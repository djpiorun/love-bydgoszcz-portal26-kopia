import { openDB, DBSchema, IDBPDatabase } from 'idb';
import JSZip from 'jszip';
import Papa from 'papaparse';

export interface GTFSSchema extends DBSchema {
  metadata: {
    key: string;
    value: any;
  };
  routes: {
    key: string;
    value: {
      route_id: string;
      route_short_name: string;
      route_long_name: string;
      route_type: string;
      route_color?: string;
      route_text_color?: string;
    };
  };
  stops: {
    key: string;
    value: {
      stop_id: string;
      stop_name: string;
      stop_lat: string;
      stop_lon: string;
    };
  };
  trips: {
    key: string;
    value: {
      trip_id: string;
      route_id: string;
      service_id: string;
      trip_headsign: string;
      direction_id: string;
      shape_id?: string;
    };
    indexes: { 'by-route': string };
  };
  stop_times: {
    key: number;
    value: {
      trip_id: string;
      arrival_time: string;
      departure_time: string;
      stop_id: string;
      stop_sequence: number;
    };
    indexes: { 'by-trip': string; 'by-stop': string };
  };
  calendar_dates: {
    key: string;
    value: {
      id: string;
      service_id: string;
      date: string;
      exception_type: string;
    };
    indexes: { 'by-date': string; 'by-service': string };
  };
}

let dbPromise: Promise<IDBPDatabase<GTFSSchema>> | null = null;

export function getDB() {
  if (!dbPromise) {
    dbPromise = openDB<GTFSSchema>('mzk-gtfs', 1, {
      upgrade(db) {
        db.createObjectStore('metadata');
        db.createObjectStore('routes', { keyPath: 'route_id' });
        db.createObjectStore('stops', { keyPath: 'stop_id' });
        
        const tripsStore = db.createObjectStore('trips', { keyPath: 'trip_id' });
        tripsStore.createIndex('by-route', 'route_id');
        
        const stopTimesStore = db.createObjectStore('stop_times', { autoIncrement: true });
        stopTimesStore.createIndex('by-trip', 'trip_id');
        stopTimesStore.createIndex('by-stop', 'stop_id');
        
        const calendarStore = db.createObjectStore('calendar_dates', { keyPath: 'id' });
        calendarStore.createIndex('by-date', 'date');
        calendarStore.createIndex('by-service', 'service_id');
      },
    });
  }
  return dbPromise;
}

export async function updateGTFSData(convexSiteUrl: string, onProgress?: (msg: string) => void) {
  const db = await getDB();
  
  if (onProgress) onProgress("Pobieranie danych GTFS...");
  
  const res = await fetch(`${convexSiteUrl}/api/gtfs-proxy`);
  if (!res.ok) throw new Error("Failed to fetch GTFS zip");
  
  const blob = await res.blob();
  
  if (onProgress) onProgress("Rozpakowywanie archiwum...");
  const zip = await JSZip.loadAsync(blob);
  
  const parseFile = async (filename: string) => {
    const file = zip.file(filename);
    if (!file) return [];
    const text = await file.async('text');
    return Papa.parse(text, { header: true, skipEmptyLines: true }).data;
  };

  if (onProgress) onProgress("Przetwarzanie tras...");
  const routes = await parseFile('routes.txt');
  if (onProgress) onProgress("Przetwarzanie przystanków...");
  const stops = await parseFile('stops.txt');
  if (onProgress) onProgress("Przetwarzanie kursów...");
  const trips = await parseFile('trips.txt');
  if (onProgress) onProgress("Przetwarzanie kalendarza...");
  const calendar_dates = await parseFile('calendar_dates.txt');
  if (onProgress) onProgress("Przetwarzanie czasów odjazdów (to może potrwać kilkanaście sekund)...");
  const stop_times = await parseFile('stop_times.txt');

  if (onProgress) onProgress("Zapisywanie do bazy danych...");
  
  const tx1 = db.transaction(['metadata', 'routes', 'stops', 'trips', 'calendar_dates'], 'readwrite');
  
  await tx1.objectStore('routes').clear();
  for (const r of routes) tx1.objectStore('routes').put(r as any);
  
  await tx1.objectStore('stops').clear();
  for (const s of stops) tx1.objectStore('stops').put(s as any);
  
  await tx1.objectStore('trips').clear();
  for (const t of trips) tx1.objectStore('trips').put(t as any);
  
  await tx1.objectStore('calendar_dates').clear();
  for (const c of calendar_dates as any[]) {
    c.id = `${c.service_id}_${c.date}`;
    tx1.objectStore('calendar_dates').put(c);
  }
  await tx1.done;

  // Stop times in a separate transaction to avoid blocking too much memory at once
  const tx2 = db.transaction('stop_times', 'readwrite');
  const stStore = tx2.objectStore('stop_times');
  await stStore.clear();
  for (const st of stop_times as any[]) {
    stStore.put({
      trip_id: st.trip_id,
      arrival_time: st.arrival_time,
      departure_time: st.departure_time,
      stop_id: st.stop_id,
      stop_sequence: parseInt(st.stop_sequence, 10)
    });
  }
  await tx2.done;
  
  const tx3 = db.transaction('metadata', 'readwrite');
  await tx3.objectStore('metadata').put(new Date().toISOString(), 'last_update');
  await tx3.done;
  
  if (onProgress) onProgress("Gotowe!");
}

export async function getGTFSMetadata() {
  const db = await getDB();
  return await db.get('metadata', 'last_update');
}

export async function getRoutes() {
  const db = await getDB();
  return await db.getAll('routes');
}

export async function getRoute(routeId: string) {
  const db = await getDB();
  return await db.get('routes', routeId);
}

export async function getTripsForRoute(routeId: string) {
  const db = await getDB();
  return await db.getAllFromIndex('trips', 'by-route', routeId);
}

export async function getStopTimesForTrip(tripId: string) {
  const db = await getDB();
  const times = await db.getAllFromIndex('stop_times', 'by-trip', tripId);
  return times.sort((a, b) => a.stop_sequence - b.stop_sequence);
}

export async function getStop(stopId: string) {
  const db = await getDB();
  return await db.get('stops', stopId);
}

export async function searchStops(query: string) {
  const db = await getDB();
  const allStops = await db.getAll('stops');
  const q = query.toLowerCase();
  return allStops.filter(s => s.stop_name.toLowerCase().includes(q)).slice(0, 20);
}

export async function getDeparturesForStop(stopId: string) {
  const db = await getDB();
  const stopTimes = await db.getAllFromIndex('stop_times', 'by-stop', stopId);
  
  // Get unique trip IDs
  const tripIds = [...new Set(stopTimes.map(st => st.trip_id))];
  
  // Fetch trips
  const trips = await Promise.all(tripIds.map(id => db.get('trips', id)));
  const tripsMap = new Map(trips.filter(Boolean).map(t => [t!.trip_id, t]));
  
  // Fetch routes for those trips
  const routeIds = [...new Set(trips.filter(Boolean).map(t => t!.route_id))];
  const routes = await Promise.all(routeIds.map(id => db.get('routes', id)));
  const routesMap = new Map(routes.filter(Boolean).map(r => [r!.route_id, r]));
  
  // Combine
  const departures = stopTimes.map(st => {
    const trip = tripsMap.get(st.trip_id);
    const route = trip ? routesMap.get(trip.route_id) : null;
    return {
      ...st,
      trip,
      route
    };
  }).filter(d => d.trip && d.route);
  
  // Sort by departure time
  return departures.sort((a, b) => a.departure_time.localeCompare(b.departure_time));
}

export async function getActiveServicesForDate(date: Date) {
  const db = await getDB();
  const dateStr = `${date.getFullYear()}${(date.getMonth() + 1).toString().padStart(2, '0')}${date.getDate().toString().padStart(2, '0')}`;
  
  const dates = await db.getAllFromIndex('calendar_dates', 'by-date', dateStr);
  const activeServices = new Set<string>();
  
  for (const d of dates) {
    if (d.exception_type === '1') {
      activeServices.add(d.service_id);
    } else if (d.exception_type === '2') {
      activeServices.delete(d.service_id);
    }
  }
  
  return activeServices;
}

export async function getServiceClassifications() {
  const db = await getDB();
  const dates = await db.getAll('calendar_dates');
  
  const serviceDays = new Map<string, Set<number>>();
  
  for (const d of dates) {
    if (d.exception_type === '1') {
      const year = parseInt(d.date.substring(0, 4));
      const month = parseInt(d.date.substring(4, 6)) - 1;
      const day = parseInt(d.date.substring(6, 8));
      const dateObj = new Date(year, month, day);
      const dayOfWeek = dateObj.getDay();
      
      if (!serviceDays.has(d.service_id)) {
        serviceDays.set(d.service_id, new Set());
      }
      serviceDays.get(d.service_id)!.add(dayOfWeek);
    }
  }
  
  const classifications: Record<string, 'WEEKDAY' | 'SATURDAY' | 'SUNDAY'> = {};
  
  for (const [serviceId, days] of serviceDays.entries()) {
    const hasWeekday = days.has(1) || days.has(2) || days.has(3) || days.has(4) || days.has(5);
    const hasSaturday = days.has(6);
    const hasSunday = days.has(0);
    
    if (hasWeekday) classifications[serviceId] = 'WEEKDAY';
    else if (hasSaturday) classifications[serviceId] = 'SATURDAY';
    else if (hasSunday) classifications[serviceId] = 'SUNDAY';
    else classifications[serviceId] = 'WEEKDAY';
  }
  
  return classifications;
}

export async function getRoutesByShortName(shortName: string) {
  const db = await getDB();
  const allRoutes = await db.getAll('routes');
  return allRoutes.filter(r => r.route_short_name === shortName);
}