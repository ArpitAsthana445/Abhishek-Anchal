/**
 * ============================================================================
 * WEDDING INVITATION CONFIGURATION
 * ============================================================================
 * Edit ONLY this file to update couple names, song, dates, venues, schedules,
 * family details, and photos.
 *
 * NOTE FOR WHATSAPP LINK PREVIEWS:
 * WhatsApp crawlers do not execute JavaScript when building link thumbnails.
 * After updating your real names/dates here, also update <title> and the
 * <meta property="og:*"> / <meta name="twitter:*"> tags in index.html.
 * ============================================================================
 */
window.WEDDING_CONFIG = {
  audio: {
    enabled: true,
    src: "asset/song/Mangal Rang(KoshalWorld.Com).mp3",
    title: "Mangal Rang",
    volume: 0.6
  },

  gate: {
    eyebrow: "Wedding Invitation",
    tagline: "Our forever begins here.",
    enterLabel: "Enter Invitation",
    backdropImage: "asset/web/moment-stroll.jpg"
  },

  couple: {
    partnerOne: "Abhishek",
    partnerTwo: "Anchal",
    monogram: "A & A",
    heroEyebrow: "Together with our families",
    heroSubtitle:
      "We joyfully invite you to join us for our Wedding & Reception on 29 & 31 January 2027 in Lucknow.",
    dateSummary: "29 & 31 January 2027",
    locationSummary: "Lucknow",
    heroImage: "asset/web/hero-rings.jpg",
    heroImageAlt: "Abhishek and Anchal holding their engagement rings together in warm evening light"
  },

  celebrations: [
    {
      id: "wedding",
      theme: "wedding",
      badge: "Ceremony 01",
      title: "The Wedding",
      subtitle: "Sacred pheras, blessings & wedding dinner",
      dateDisplay: "Friday, 29 January 2027",
      timeDisplay: "7:00 PM onwards",
      isoStart: "2027-01-29T19:00:00+05:30",
      isoEnd: "2027-01-30T00:30:00+05:30",
      venueName: "Dream Paradise Guest House & Marriage Lawn",
      addressLine: "Swaraj Green City, Raebareli Road, Mohanlalganj",
      cityLine: "Lucknow, Uttar Pradesh",
      landmark: "Swaraj Green City, Raebareli Road (Mohanlalganj)",
      parkingNote: "Guest parking available at the venue.",
      mapUrl: "https://maps.google.com/?q=Dream+Paradise+Guest+House+Swaraj+Green+City+Mohanlalganj+Lucknow",
      dressCode: "Traditional Indian",
      image: "asset/web/wedding-couple.jpg",
      imageAlt: "Abhishek and Anchal standing forehead-to-forehead holding hands in cream sherwani and blush lehenga",
      schedule: [
        { time: "7:00 PM", title: "Baraat Arrival & Welcome" },
        { time: "8:00 PM", title: "Varmala Ceremony" },
        { time: "9:00 PM", title: "Wedding Dinner" },
        { time: "10:30 PM", title: "Sacred Pheras & Blessings" }
      ]
    },
    {
      id: "reception",
      theme: "reception",
      badge: "Ceremony 02",
      title: "The Reception",
      subtitle: "An evening of warmth, blessings & celebratory dinner",
      dateDisplay: "Sunday, 31 January 2027",
      timeDisplay: "8:00 PM onwards",
      isoStart: "2027-01-31T20:00:00+05:30",
      isoEnd: "2027-02-01T00:00:00+05:30",
      venueName: "JRM Marriage Lawn",
      addressLine: "Dubagga Road, Alamnagar",
      cityLine: "Lucknow, Uttar Pradesh",
      landmark: "Dubagga Road, Alamnagar",
      parkingNote: "Guest parking available at the venue.",
      mapUrl: "https://maps.google.com/?q=JRM+Marriage+Lawn+Dubagga+Road+Alamnagar+Lucknow",
      dressCode: "Evening Formal / Traditional",
      image: "asset/web/reception-twirl.jpg",
      imageAlt: "Abhishek and Anchal dancing joyfully together along a lantern-lit evening courtyard",
      schedule: [
        { time: "8:00 PM", title: "Guest Welcome & Refreshments" },
        { time: "8:45 PM", title: "Couple Entry & Blessings" },
        { time: "9:15 PM", title: "Reception Dinner" }
      ]
    }
  ],

  moments: [
    {
      src: "asset/web/moment-stroll.jpg",
      alt: "Abhishek and Anchal walking hand in hand down a warm lantern-lit evening walkway",
      caption: "Quiet footsteps together before the festivities."
    },
    {
      src: "asset/web/moment-vows.jpg",
      alt: "Close-up silhouette of Abhishek and Anchal holding mehendi-adorned hands in warm golden light",
      caption: "Hands held gently in warm golden light."
    },
    {
      src: "asset/web/moment-hands.jpg",
      alt: "Close-up of mehendi-adorned hands resting gently over cream sherwani and blush lehenga embroidery",
      caption: "Details in mehendi, silk, and forever."
    }
  ],

  families: {
    eyebrow: "With Love & Blessings",
    title: "Our Families",
    noteBody:
      "With the blessings of our parents and loved ones, we look forward to celebrating these sacred milestones together with you in Lucknow.",
    hosts: [
      {
        side: "Groom's Family",
        parents: "Abhishek Asthana",
        elders: "Son of Mr. Sandeep Asthana & Mrs. Pratibha Asthana",
        city: "Lucknow"
      },
      {
        side: "Bride's Family",
        parents: "Anchal Srivastava",
        elders: "Daughter of Mr. Brijesh Srivastava & Mrs. Sudha Srivastava",
        city: "Lucknow"
      }
    ]
  },

  countdown: {
    targetIso: "2027-01-29T19:00:00+05:30",
    eyebrow: "Save The Dates",
    heading: "Counting down to the celebrations",
    liveNote: "29 & 31 January 2027 · Lucknow",
    todayNote: "The wedding celebrations are happening today!",
    pastNote: "Thank you for celebrating this wonderful weekend with us."
  },

  footer: {
    closingLine: "Your presence and blessings mean the world to us."
  }
};
