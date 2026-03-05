import { mutation } from "./_generated/server";

export const seedArticles = mutation({
  args: {},
  handler: async (ctx) => {
    const articles = [
      {
        title: "Bydgoski Węzeł Wodny: Historia i Przyszłość Miasta nad Brdą",
        excerpt: "Brda to serce Bydgoszczy. Poznaj fascynującą historię Bydgoskiego Węzła Wodnego, który od wieków kształtuje tożsamość miasta, oraz ambitne plany jego dalszej rewitalizacji i wykorzystania turystycznego.",
        content: "Bydgoszcz od zawsze żyła z rzeki i dla rzeki. Bydgoski Węzeł Wodny to unikalny w skali europejskiej system dróg wodnych, łączący Wisłę z Odrą poprzez Brdę, Kanał Bydgoski i Noteć. Historia tego miejsca sięga XVIII wieku, kiedy to budowa Kanału Bydgoskiego otworzyła nowe perspektywy handlowe, czyniąc miasto kluczowym punktem na mapie transportowej kontynentu. Dziś rzeka nie służy już głównie transportowi towarów, ale stała się salonem miasta. Rewitalizacja bulwarów, budowa nowoczesnych przystani, takich jak Marina Bydgoszcz, oraz przywrócenie żeglugi pasażerskiej (Bydgoski Tramwaj Wodny) to tylko początek. Miasto planuje kolejne inwestycje, w tym odnowienie historycznych śluz oraz stworzenie nowych ścieżek edukacyjnych wzdłuż starego kanału. Bydgoszczanie coraz chętniej spędzają czas nad wodą, korzystając z wypożyczalni kajaków i rowerów wodnych, co potwierdza, że powrót miasta nad rzekę jest procesem nie tylko architektonicznym, ale przede wszystkim społecznym. Woda w Bydgoszczy to nie tylko krajobraz, to styl życia, który przyciąga turystów szukających spokoju i kontaktu z naturą w samym centrum metropolii.",
        category: "miasto",
        imageUrl: "https://images.unsplash.com/photo-1517733948473-98921171d210?q=80&w=1000&auto=format&fit=crop",
        author: "Anna Nowak",
        publishedAt: Date.now(),
        featured: true,
        tags: ["Brda", "historia", "rewitalizacja"]
      },
      {
        title: "Opera Nova: Architektoniczna Perła i Światowa Scena Baletowa",
        excerpt: "Trzy kręgi Opery Nova to jeden z najbardziej rozpoznawalnych symboli Bydgoszczy. Dowiedz się, jak powstawał ten monumentalny obiekt i dlaczego Bydgoski Festiwal Operowy przyciąga największe gwiazdy z całego świata.",
        content: "Budowa Opery Nova trwała ponad 30 lat, ale efekt końcowy przeszedł najśmielsze oczekiwania. Charakterystyczne trzy kręgi wpisały się na stałe w panoramę miasta, tworząc harmonijną całość z zakolem Brdy. Dziś Opera Nova to jedna z najnowocześniejszych scen w Polsce, dysponująca nie tylko imponującą salą widowiskową, ale także profesjonalnym zapleczem technicznym. To tutaj odbywa się prestiżowy Bydgoski Festiwal Operowy, który co roku gromadzi wybitnych artystów z najbardziej znanych teatrów operowych świata. Festiwal to nie tylko spektakle, to wielkie święto kultury, które promuje Bydgoszcz jako ważny ośrodek sztuki wysokiej. Poza festiwalem, opera oferuje bogaty repertuar – od klasycznych oper Verdiego i Pucciniego, przez widowiskowe balety, aż po nowoczesne musicale. Warto również wspomnieć o czwartym kręgu, który jest obecnie w budowie i ma stać się nowoczesnym centrum kongresowym, jeszcze bardziej zwiększając potencjał tego miejsca. Opera Nova to dowód na to, że determinacja w dążeniu do celu pozwala stworzyć coś, co przetrwa pokolenia i będzie powodem do dumy dla wszystkich mieszkańców regionu.",
        category: "kultura",
        imageUrl: "https://images.unsplash.com/photo-1503095396549-807759245b35?q=80&w=1000&auto=format&fit=crop",
        author: "Marek Wiśniewski",
        publishedAt: Date.now() - 3600000,
        tags: ["opera", "balet", "architektura"]
      },
      {
        title: "Bydgoski Park Przemysłowy: Silnik Gospodarczy Regionu",
        excerpt: "Setki hektarów, tysiące miejsc pracy i globalne marki. Sprawdzamy, jak Bydgoski Park Przemysłowo-Technologiczny przyciąga inwestorów i jak wpływa na rozwój lokalnego rynku pracy w sektorze nowoczesnych technologii.",
        content: "Bydgoski Park Przemysłowo-Technologiczny (BPPT) to miejsce, gdzie tradycja przemysłowa Bydgoszczy spotyka się z nowoczesnym biznesem. Położony na terenach dawnych zakładów chemicznych, park stał się magnesem dla firm z branży logistycznej, produkcyjnej oraz IT. Dzięki doskonałemu skomunikowaniu z drogami ekspresowymi S5 i S10 oraz bliskości lotniska, BPPT oferuje idealne warunki do rozwoju. Obecnie na jego terenie działa ponad 150 firm, które zatrudniają tysiące osób, znacząco obniżając poziom bezrobocia w regionie. Miasto nieustannie inwestuje w infrastrukturę parku, budując nowe drogi, oświetlenie oraz sieci telekomunikacyjne. Ważnym elementem BPPT jest również Inkubator Przedsiębiorczości, który wspiera młode startupy w ich pierwszych krokach na rynku. To tutaj rodzą się innowacyjne rozwiązania, które później trafiają na rynki całego świata. Rozwój parku to nie tylko korzyści ekonomiczne, ale także impuls do zmian w szkolnictwie zawodowym i wyższym – uczelnie coraz ściślej współpracują z biznesem, dostosowując programy nauczania do realnych potrzeb pracodawców. BPPT to fundament stabilności gospodarczej Bydgoszczy, który pozwala z optymizmem patrzeć w przyszłość.",
        category: "biznes",
        imageUrl: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=1000&auto=format&fit=crop",
        author: "Tomasz Zieliński",
        publishedAt: Date.now() - 7200000,
        tags: ["biznes", "inwestycje", "praca"]
      },
      {
        title: "Tajemnice Exploseum: Podróż w Czasie do Fabryki DAG Fabrik Bromberg",
        excerpt: "Ukryte w lesie betonowe konstrukcje skrywają mroczną historię II wojny światowej. Exploseum to unikalne muzeum, które w poruszający sposób opowiada o pracy przymusowej i technice produkcji materiałów wybuchowych.",
        content: "Exploseum to jedno z najbardziej niezwykłych muzeów w Polsce, a może i w Europie. Mieści się w dawnej fabryce materiałów wybuchowych DAG Fabrik Bromberg, zbudowanej przez III Rzeszę w czasie okupacji. Podziemne tunele, potężne hale produkcyjne i systemy zabezpieczeń robią ogromne wrażenie na zwiedzających. Trasa turystyczna prowadzi przez kilka budynków połączonych tunelami, a multimedialne wystawy przybliżają nie tylko procesy chemiczne, ale przede wszystkim tragiczne losy tysięcy robotników przymusowych, którzy pracowali tu w nieludzkich warunkach. Muzeum nie ogranicza się tylko do historii wojny – pokazuje również rozwój techniki militarnej na przestrzeni wieków oraz wpływ odkryć Nobla na losy świata. Exploseum to miejsce refleksji nad ciemną stroną ludzkiego geniuszu. Otoczone gęstym lasem, budynki fabryki były doskonale zamaskowane przed nalotami alianckimi, co pozwoliło im przetrwać do dziś w niemal nienaruszonym stanie. Wizyta tutaj to obowiązkowy punkt dla każdego miłośnika historii i architektury przemysłowej. To lekcja, której nie da się zapomnieć, przypominająca o cenie, jaką ludzkość płaci za postęp napędzany konfliktami zbrojnymi.",
        category: "kultura",
        imageUrl: "https://images.unsplash.com/photo-1554907984-15263bfd63bd?q=80&w=1000&auto=format&fit=crop",
        author: "Marek Wiśniewski",
        publishedAt: Date.now() - 10800000,
        tags: ["muzeum", "historia", "wojna"]
      },
      {
        title: "Kulinarna Bydgoszcz: Gdzie Smaki Tradycji Spotykają Nowoczesność",
        excerpt: "Od gęsiny po rzemieślnicze piwa – bydgoska gastronomia przeżywa swój renesans. Odkrywamy najlepsze restauracje na Wyspie Młyńskiej i w okolicach Starego Rynku, które zachwycają najbardziej wymagających smakoszy.",
        content: "Bydgoszcz staje się coraz ważniejszym punktem na kulinarnej mapie Polski. Sercem gastronomii jest bez wątpienia Wyspa Młyńska i Stary Rynek, gdzie w zabytkowych kamienicach i nowoczesnych pawilonach działają lokale serwujące dania z całego świata. Jednak to lokalne produkty są tym, co wyróżnia Bydgoszcz. Gęsina kujawska, serwowana na wiele sposobów, to absolutny hit jesiennych menu. Restauratorzy coraz częściej sięgają po zapomniane przepisy kuchni regionalnej, nadając im nowoczesny sznyt. Nie można zapomnieć o tradycjach piwowarskich – Warzelnia Piwa przy samej Brdzie to miejsce, gdzie można spróbować trunków warzonych na miejscu, podziwiając jednocześnie widok na rzekę. Dla miłośników kawy Bydgoszcz oferuje liczne palarnie i kawiarnie specialty, takie jak Bromberg Kaffee, gdzie aromat świeżo mielonych ziaren przyciąga przechodniów już z daleka. Gastronomia to jednak nie tylko jedzenie, to także atmosfera. Letnie ogródki nad rzeką, festiwale food trucków i nocne targi śniadaniowe sprawiają, że miasto tętni życiem o każdej porze dnia. Bydgoscy szefowie kuchni to pasjonaci, którzy nie boją się eksperymentować, łącząc smaki Azji czy Ameryki z tym, co najlepsze w naszych lasach i polach. To sprawia, że każda wizyta w bydgoskiej restauracji to nowa, fascynująca przygoda.",
        category: "gastronomia",
        imageUrl: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=1000&auto=format&fit=crop",
        author: "Piotr Kowalski",
        publishedAt: Date.now() - 14400000,
        tags: ["jedzenie", "restauracje", "kuchnia"]
      },
      {
        title: "Myślęcinek: Największy Park Miejski w Polsce Zaprasza",
        excerpt: "Leśny Park Kultury i Wypoczynku to ponad 800 hektarów zieleni w granicach miasta. Sprawdź, jakie atrakcje czekają na Ciebie w Myślęcinku – od ogrodu zoologicznego po stoki narciarskie i trasy rowerowe.",
        content: "Myślęcinek to prawdziwy skarb Bydgoszczy. To tutaj mieszkańcy uciekają od zgiełku miasta, by odetchnąć świeżym powietrzem i aktywnie spędzić czas. Park oferuje atrakcje dla każdego, niezależnie od wieku czy zainteresowań. Ogród Fauny Polskiej to unikalne ZOO, skupiające się na rodzimych gatunkach zwierząt, co czyni je doskonałym miejscem edukacyjnym dla dzieci. Ogród Botaniczny z malowniczymi stawami i alpinarium to z kolei raj dla spacerowiczów i fotografów. Dla fanów adrenaliny Myślęcinek przygotował park linowy, pole do paintballa oraz stok narciarski, który zimą cieszy się ogromną popularnością. Latem park zamienia się w centrum koncertowe i festiwalowe, goszcząc największe gwiazdy polskiej sceny muzycznej. Kilometry ścieżek rowerowych i biegowych pozwalają na uprawianie sportu w otoczeniu natury, a liczne polany grillowe sprzyjają rodzinnym piknikom. Myślęcinek to także Centrum Edukacji Ekologicznej, które uczy, jak dbać o środowisko. To miejsce pokazuje, że Bydgoszcz to miasto zielone, które dba o jakość życia swoich mieszkańców. Niezależnie od pory roku, Myślęcinek zawsze ma coś do zaoferowania – od wiosennych spacerów wśród kwitnących drzew, po jesienne biegi przełajowe w kolorowej scenerii lasu.",
        category: "miasto",
        imageUrl: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?q=80&w=1000&auto=format&fit=crop",
        author: "Anna Nowak",
        publishedAt: Date.now() - 18000000,
        tags: ["natura", "park", "relaks"]
      },
      {
        title: "Sportowa Bydgoszcz: Od Lekkoatletyki po Żużlowe Emocje",
        excerpt: "Bydgoszcz to miasto sportu. Poznaj historię sukcesów Zawiszy, poczuj magię stadionu Polonii i dowiedz się, dlaczego nasze miasto jest uznawane za światową stolicę lekkoatletyki.",
        content: "Sport jest wpisany w DNA Bydgoszczy. Miasto posiada infrastrukturę, której mogą pozazdrościć mu inne metropolie. Stadion Zawiszy im. Zdzisława Krzyszkowiaka to arena, na której bito rekordy świata i gościły największe gwiazdy światowej lekkoatletyki. To tutaj odbywają się prestiżowe mityngi, takie jak Irena Szewińska Memorial, przyciągające tysiące kibiców. Ale Bydgoszcz to nie tylko bieżnia. Żużel to religia dla wielu mieszkańców – mecze Polonii Bydgoszcz to widowiska pełne adrenaliny i rywalizacji na najwyższym poziomie. Atmosfera na stadionie przy ul. Sportowej jest jedyna w swoim rodzaju. Miasto odnosi sukcesy również w wioślarstwie i kajakarstwie, co jest naturalne przy tak bliskim związku z rzeką. Bydgoscy wioślarze regularnie przywożą medale z Igrzysk Olimpijskich i Mistrzostw Świata. Nie można zapomnieć o koszykówce (Astoria) i siatkówce, które również mają rzesze oddanych fanów. Bydgoszcz inwestuje w sport dzieci i młodzieży, budując nowe orliki, baseny i hale sportowe. Dzięki temu rosną kolejne pokolenia mistrzów, którzy z dumą reprezentują miasto na arenie międzynarodowej. Sport w Bydgoszczy to nie tylko wyniki, to przede wszystkim wspólnota, emocje i promocja zdrowego stylu życia wśród wszystkich pokoleń.",
        category: "rozrywka",
        imageUrl: "https://images.unsplash.com/photo-1517649763962-0c623066013b?q=80&w=1000&auto=format&fit=crop",
        author: "Ewa Mazur",
        publishedAt: Date.now() - 21600000,
        tags: ["sport", "emocje", "zawisza"]
      },
      {
        title: "Teatr Polski: Scena Odważnych Pytań i Nowoczesnej Formy",
        excerpt: "Teatr Polski w Bydgoszczy od lat wyznacza trendy w polskim życiu teatralnym. Analizujemy fenomen bydgoskiej sceny, która nie boi się trudnych tematów i eksperymentalnych inscenizacji.",
        content: "Teatr Polski im. Hieronima Konieczki to jedna z najważniejszych instytucji kultury w regionie i jeden z najbardziej cenionych teatrów w kraju. Jego siłą jest odwaga w podejmowaniu tematów aktualnych, często kontrowersyjnych, ale zawsze ważnych społecznie. Bydgoska scena to miejsce spotkań wybitnych reżyserów i utalentowanego zespołu aktorskiego, który nie boi się wyzwań. Spektakle Teatru Polskiego regularnie zdobywają nagrody na najważniejszych festiwalach teatralnych w Polsce i za granicą. Ważnym elementem działalności jest Festiwal Prapremier, który skupia się na nowych tekstach i świeżym spojrzeniu na dramaturgię. Teatr to jednak nie tylko budynek przy al. Mickiewicza – to liczne projekty edukacyjne, warsztaty dla seniorów i młodzieży oraz czytania performatywne w nietypowych przestrzeniach miasta. Obecnie budynek przechodzi gruntowną modernizację, która ma dostosować go do wymogów XXI wieku, zachowując jednocześnie jego historyczny charakter. Teatr Polski to serce intelektualne Bydgoszczy, miejsce, które zmusza do myślenia, prowokuje do dyskusji i pozwala spojrzeć na świat z innej perspektywy. To tutaj kultura staje się żywym dialogiem z widzem, a każda premiera jest wydarzeniem, o którym mówi się długo po opadnięciu kurtyny.",
        category: "kultura",
        imageUrl: "https://images.unsplash.com/photo-1503095396549-807759245b35?q=80&w=1000&auto=format&fit=crop",
        author: "Ewa Mazur",
        publishedAt: Date.now() - 25200000,
        tags: ["teatr", "sztuka", "kultura"]
      },
      {
        title: "Bydgoska Wenecja: Najbardziej Romantyczny Zakątek Miasta",
        excerpt: "Kamienice wyrastające wprost z wody, urokliwe mostki i kawiarniane ogródki. Odkryj magię Bydgoskiej Wenecji – miejsca, które zachwyca o każdej porze dnia i nocy.",
        content: "Bydgoska Wenecja to fragment Starego Miasta, który swoją nazwę zawdzięcza malowniczemu położeniu nad Młynówką. To tutaj rzędy zabytkowych kamienic przeglądają się w lustrze wody, tworząc widok, który zapiera dech w piersiach. Niegdyś była to dzielnica rzemieślników i drobnych przedsiębiorców, dziś to centrum życia towarzyskiego i artystycznego. Spacer wąskimi uliczkami, przejście przez Mostek Kiepury czy odpoczynek na schodach przy rzece to punkty obowiązkowe każdej wizyty w Bydgoszczy. Wieczorem, gdy budynki są pięknie iluminowane, a z kawiarni dobiega muzyka, Wenecja nabiera magicznego charakteru. To ulubione miejsce zakochanych i artystów szukających inspiracji. Wiele kamienic przeszło w ostatnich latach renowację, odzyskując dawny blask i mieszcząc w swoich wnętrzach stylowe apartamenty, galerie sztuki oraz przytulne restauracje. Bydgoska Wenecja to także miejsce, gdzie odbywają się liczne wydarzenia plenerowe, takie jak koncerty na wodzie czy pokazy kina letniego. To tutaj najlepiej czuć ducha dawnej Bydgoszczy, która potrafiła harmonijnie połączyć architekturę z naturalnym biegiem rzeki. To miejsce, które udowadnia, że piękno tkwi w szczegółach – w odbiciu ceglanej ściany w wodzie, w zapachu kawy o poranku i w szumie rzeki, która od wieków płynie tym samym korytem.",
        category: "rozrywka",
        imageUrl: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?q=80&w=1000&auto=format&fit=crop",
        author: "Piotr Kowalski",
        publishedAt: Date.now() - 28800000,
        tags: ["wenecja", "spacer", "romantyzm"]
      },
      {
        title: "Innowacje i Nauka: Jak Bydgoskie Uczelnie Kształtują Przyszłość",
        excerpt: "Uniwersytet Kazimierza Wielkiego, Politechnika Bydgoska i Collegium Medicum to filary nauki w regionie. Sprawdzamy, jakie nowoczesne kierunki studiów i projekty badawcze przyciągają studentów z całej Polski.",
        content: "Bydgoszcz to silny ośrodek akademicki, w którym kształci się ponad 30 tysięcy studentów. Trzy główne uczelnie publiczne – UKW, Politechnika Bydgoska oraz Collegium Medicum UMK – stanowią fundament rozwoju intelektualnego miasta. Politechnika Bydgoska, po niedawnej transformacji z uniwersytetu technologicznego, stawia na silną współpracę z przemysłem, oferując kierunki takie jak mechatronika, odnawialne źródła energii czy nowoczesne projektowanie. UKW to z kolei centrum nauk humanistycznych, społecznych i przyrodniczych, które dynamicznie rozwija swoją bazę badawczą. Collegium Medicum to jedna z najlepszych uczelni medycznych w kraju, kształcąca lekarzy i farmaceutów na światowym poziomie. Bydgoskie uczelnie to nie tylko sale wykładowe, to nowoczesne laboratoria, w których prowadzone są badania nad nowymi materiałami, lekami czy technologiami IT. Miasto wspiera studentów poprzez systemy stypendialne oraz współpracę z biznesem, co ułatwia start zawodowy absolwentom. Życie studenckie w Bydgoszczy to także liczne koła naukowe, festiwale nauki i juwenalia, które dodają miastu energii. Inwestycja w naukę to inwestycja w przyszłość Bydgoszczy, która staje się coraz bardziej atrakcyjnym miejscem dla młodych, ambitnych ludzi szukających wysokiej jakości edukacji i dobrych perspektyw zawodowych.",
        category: "biznes",
        imageUrl: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?q=80&w=1000&auto=format&fit=crop",
        author: "Tomasz Zieliński",
        publishedAt: Date.now() - 32400000,
        tags: ["nauka", "studia", "przyszłość"]
      }
    ];

    for (const article of articles) {
      await ctx.db.insert("articles", article as any);
    }
    return `Successfully seeded ${articles.length} new articles with rich content.`;
  },
});