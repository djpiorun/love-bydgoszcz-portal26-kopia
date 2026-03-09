import { mutation } from "./_generated/server";

export const seedAuthors = mutation({
  args: {},
  handler: async (ctx) => {
    const authors = [
      {
        name: "Anna Nowak",
        email: "anna.nowak@lovebydgoszcz.pl",
        role: "member",
        image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=200&auto=format&fit=crop",
        coverImage: "https://images.unsplash.com/photo-1517733948473-98921171d210?q=80&w=1000&auto=format&fit=crop",
        subtitle: "Redaktor Naczelna",
        status: "Aktywna",
        description: "Dziennikarka z 10-letnim stażem. Pasjonatka historii Bydgoszczy i lokalnej architektury. W wolnym czasie uwielbia spacery po Myślęcinku.",
        contactEmail: "anna.nowak@lovebydgoszcz.pl",
        contactPhone: "+48 123 456 789",
        facebookUrl: "https://facebook.com",
        instagramUrl: "https://instagram.com",
        twitterUrl: "https://twitter.com",
        websiteUrl: "https://lovebydgoszcz.pl",
        isLoveBydgoszczTeam: true,
      },
      {
        name: "Marek Wiśniewski",
        email: "marek.wisniewski@lovebydgoszcz.pl",
        role: "member",
        image: "https://images.unsplash.com/photo-1599566150163-29194dcaad36?q=80&w=200&auto=format&fit=crop",
        coverImage: "https://images.unsplash.com/photo-1503095396549-807759245b35?q=80&w=1000&auto=format&fit=crop",
        subtitle: "Dziennikarz Kulturalny",
        status: "W terenie",
        description: "Zawsze tam, gdzie dzieje się coś ciekawego. Recenzent teatralny i muzyczny. Miłośnik Opery Nova i Teatru Polskiego.",
        contactEmail: "marek.wisniewski@lovebydgoszcz.pl",
        facebookUrl: "https://facebook.com",
        instagramUrl: "https://instagram.com",
        isLoveBydgoszczTeam: true,
      },
      {
        name: "Tomasz Zieliński",
        email: "tomasz.zielinski@lovebydgoszcz.pl",
        role: "member",
        image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop",
        coverImage: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=1000&auto=format&fit=crop",
        subtitle: "Ekspert ds. Biznesu",
        status: "Aktywny",
        description: "Analizuje rynek, śledzi inwestycje i rozmawia z przedsiębiorcami. Zna Bydgoski Park Przemysłowo-Technologiczny jak własną kieszeń.",
        contactEmail: "tomasz.zielinski@lovebydgoszcz.pl",
        twitterUrl: "https://twitter.com",
        isLoveBydgoszczTeam: false,
      },
      {
        name: "Piotr Kowalski",
        email: "piotr.kowalski@lovebydgoszcz.pl",
        role: "member",
        image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=200&auto=format&fit=crop",
        coverImage: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=1000&auto=format&fit=crop",
        subtitle: "Krytyk Kulinarny",
        status: "Degustuje",
        description: "Odkrywa nowe smaki na kulinarnej mapie Bydgoszczy. Od food trucków po eleganckie restauracje na Wyspie Młyńskiej.",
        contactEmail: "piotr.kowalski@lovebydgoszcz.pl",
        instagramUrl: "https://instagram.com",
        isLoveBydgoszczTeam: true,
      },
      {
        name: "Ewa Mazur",
        email: "ewa.mazur@lovebydgoszcz.pl",
        role: "member",
        image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=200&auto=format&fit=crop",
        coverImage: "https://images.unsplash.com/photo-1517649763962-0c623066013b?q=80&w=1000&auto=format&fit=crop",
        subtitle: "Dziennikarka Sportowa",
        status: "Na stadionie",
        description: "Żużel, lekkoatletyka, wioślarstwo - żaden sport nie ma przed nią tajemnic. Kibicuje bydgoskim drużynom od dziecka.",
        contactEmail: "ewa.mazur@lovebydgoszcz.pl",
        twitterUrl: "https://twitter.com",
        isLoveBydgoszczTeam: true,
      }
    ];

    for (const author of authors) {
      const existing = await ctx.db.query("users").withIndex("email", q => q.eq("email", author.email)).first();
      if (!existing) {
        await ctx.db.insert("users", author as any);
      } else {
        await ctx.db.patch(existing._id, author as any);
      }
    }
    return `Successfully seeded ${authors.length} authors.`;
  },
});
