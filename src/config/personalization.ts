export type HeroVideoFit = 'cover' | 'contain' | 'smart';

export interface TimelineEntry {
  /** Short date or chapter label, e.g. "October 2025" */
  date: string;
  /** Title of the memory */
  title: string;
  /** Short heartfelt description */
  description: string;
  /** Optional image URL (e.g. "/assets/gallery/memory-1.jpg") */
  image?: string;
}

export interface HeartbeatNote {
  nickname: string;
  note: string;
}

export interface PersonalizationConfig {
  /** Your girlfriend's name or affectionate nickname. Leave empty to keep copy universal. */
  girlfriendName: string;
  /** Your name (optional, displayed subtly where appropriate). */
  senderName: string;
  /** Full personal message revealed inside the animated Love Letter envelope. */
  loveMessage: string;
  /** Closing signature shown at the end of the Love Letter (e.g. "Forever yours, ..."). */
  signature: string;
  /** Message revealed when opening the Special Gift. */
  surpriseMessage: string;
  /** Rotating nickname-and-note messages revealed by tapping the Heartbeat Surprise. */
  heartbeatNotes: HeartbeatNote[];
  /**
   * Optional captions paired in alphabetical filename order with images in `src/assets/gallery/`.
   * Example: ["Our first evening walk", "Golden hour together", "Midnight laughter"]
   */
  photoCaptions: string[];
  /**
   * Optional relationship timeline entries.
   * When left empty, the timeline section automatically stays hidden in production builds.
   */
  timeline: TimelineEntry[];
  /**
   * Messages revealed one by one as each star in the heart constellation is clicked.
   * Supports up to 8 custom messages (one per interactive star).
   */
  constellationMessages: string[];
  /**
   * Optional closing line revealed once every constellation star is connected into the full heart.
   * Leave empty to show a gentle poetic line instead.
   */
  constellationFinalMessage: string;
  /**
   * Controls how `public/assets/hero/hero-video.mp4` fills the hero viewport:
   * - "cover" (default): fills the full viewport; may crop edges on mismatched ratios
   * - "contain": preserves the full video frame over a soft blurred ambient backdrop
   * - "smart": full-screen `cover` on desktop; adaptive fit on mobile
   */
  heroVideoFit: HeroVideoFit;
  /**
   * Rotation for `public/assets/hero/hero-video.mp4`:
   * - "auto" | 0: keep the original orientation upright
   * - -90 (current): rotate 90 degrees left
   * - 90 | 180: force a specific angle in degrees if your video was recorded sideways
   */
  heroVideoRotation: 'auto' | 0 | 90 | -90 | 180;
  /**
   * Rotation for `public/assets/gift/eye.jpg`:
   * - "auto" (default): rotate sideways portrait eye photos so the eyes sit upright horizontally
   * - 0 | 90 | -90 | 180: force a specific angle in degrees
   */
  eyeImageRotation: 'auto' | 0 | 90 | -90 | 180;
}

/**
 * CENTRAL PERSONALIZATION FILE
 * ----------------------------
 * Edit the values below before deploying your gift site to Vercel.
 * Name and signature fields are blank by default; message arrays contain
 * the current starter copy and can be changed to suit your story.
 */
export const personalization: PersonalizationConfig = {
  girlfriendName: '',
  senderName: '',
  loveMessage:
    'My dearest Chand Moni, 🥹❤️ তোমার প্রতিটি সাফল্যে আমি যেমন গর্বিত, তেমনি তোমার প্রতিটি কঠিন সময়েও তোমার পাশে থাকতে চাই। আমি তোমাকে শুধু আজকের জন্য ভালোবাসি না, আমি তোমাকে আমার পুরো জীবনের জন্য চাই। তোমার হাসির দিনে হাসতে, মন খারাপের দিনে আগলে রাখতে, তোমার স্বপ্নগুলো পূরণ হতে দেখতে চাই। আমি প্রতিশ্রুতি দিচ্ছি, জীবনের পথ যতই কঠিন হোক, তোমার হাতটা ছেড়ে যাব না। সময়ের সঙ্গে বয়স বাড়বে, বদলাবে অনেক কিছু, কিন্তু তোমার প্রতি আমার ভালোবাসা কখনো পুরোনো হবে না। এক জীবনে, বারবার, প্রতিটি জন্মে তোমাকেই চাই, আমার চাঁদমণি। তুমি আমার আজ, আমার আগামী, আমার সারাজীবন! 🌙❤️♾️',
  signature: '',
  surpriseMessage: '',
  heartbeatNotes: [
    { nickname: 'My LoKkhii Bow ❤️', note: 'My heart belongs to you forever! 🥹' },
    { nickname: 'My Sonuuu 💗', note: 'You are my sweetest happiness!' },
    { nickname: 'My LoKkhii 💝', note: 'You make my world beautiful!' },
    { nickname: 'My Sona Pakhi 🫂', note: 'I wish I could hug you forever!' },
    { nickname: 'My Jan ❤️', note: 'You are my favourite person!' },
    { nickname: 'My Jan Pakhi 🥰', note: "I'll choose you in every lifetime!" },
    { nickname: 'My Picchi 🎀', note: 'You are my little princess!' },
    { nickname: 'My Nill Pori 🌙', note: 'You shine in my universe!' },
    { nickname: 'My Nilu 🫀', note: 'You live in every heartbeat!' },
    { nickname: 'My Romu 💍', note: 'My forever starts with you!' },
    { nickname: 'My Heartbeat ❤️', note: 'Every beat whispers your name!' },
    { nickname: 'My Princess 👸', note: 'You deserve the whole universe!' },
    { nickname: 'My Queen 👑', note: "I'll always treat you like royalty!" },
    { nickname: 'My Love 💗', note: "Loving you is my favourite feeling!" },
    { nickname: 'My Baby 🧸', note: 'You are my little bundle of joy!' },
    { nickname: 'My Jaan 💞', note: 'You are my life!' },
    { nickname: 'My Moon 🌙', note: 'You brighten my darkest nights!' },
    { nickname: 'My Angel 🦋', note: 'You are my sweetest blessing!' },
    { nickname: 'My Sunshine ☀️', note: 'You make every day brighter!' },
    { nickname: 'My Future Wife 💍', note: 'I dream of forever with you!' },
    { nickname: 'My Forever Love ♾️', note: 'My love has no ending!' },
    { nickname: 'My Little Happiness 🌸', note: 'You make me smile effortlessly!' },
    { nickname: 'My Dream Girl 💖', note: 'You are everything I dreamed of!' },
    { nickname: 'My Soulmate 🤍', note: 'My heart feels at home with you!' },
    { nickname: 'My Cutie Pie 😘', note: 'Your smile steals my heart!' },
    { nickname: 'My Chand Moni 🌙', note: 'You are my brightest moon!' },
    { nickname: 'My Pakhi 🕊️', note: 'My heart always flies towards you!' },
    { nickname: 'My Shona 💝', note: 'You are more precious than gold!' },
    { nickname: 'My Life Queen 👑', note: "I'll keep you my queen forever!" },
    { nickname: 'My World 🌍❤️', note: 'My world begins and ends with you!' },
    { nickname: 'My Everything 🫶🏻', note: 'You mean everything to me!' },
    { nickname: 'My Favourite Person 🥺', note: 'Nobody can ever take your place!' },
    { nickname: 'My One & Only 💗', note: 'There will never be another you!' },
    { nickname: 'My Beautiful Girl 🌹', note: 'You are beautiful inside and out!' },
  ],
  photoCaptions: [],
  timeline: [
    {
      date: 'The beginning',
      title: 'The First Time Our Eyes Met',
      description:
        "I still remember meeting your eyes on that road. In that small moment, something in my heart changed. I couldn't have known then how often I'd think of you—or how special you'd become to me. ❤️",
    },
    {
      date: 'Our café moment',
      title: 'A Little World of Our Own',
      description:
        'Sitting face to face across that café table, I got lost in your eyes and forgot the world around us. It was such a simple moment, yet it became one of my most treasured memories with you. ☕',
    },
    {
      date: 'Your birthday',
      title: 'The Journey Was Worth Every Mile',
      description:
        "I travelled a long way just to be with you on your birthday. The distance didn't matter; all I wanted was to share that special day by your side. Every moment together became a memory I'll hold close forever. 🥹",
    },
    {
      date: 'A day I wish could last longer',
      title: 'The Firsts I’ll Always Remember',
      description:
        "Holding your hand for the very first time, looking into your eyes from so close, and holding you in my arms made that day unlike anything I'd experienced before. I felt a deep connection I could hardly put into words. I wished time would stop—and if I could, I'd relive those moments again and again. 🫂",
    },
    {
      date: 'For all the years ahead',
      title: 'A Lifetime of Memories',
      description:
        "Some moments pass, but the most precious ones become part of our hearts. From our first glance to our first handhold and those long hugs, every little memory with you is precious to me. You are more than a beautiful part of my past; you're the person I want beside me as we create a lifetime of memories together. 💍",
    },
  ],
  constellationMessages: [
    'The first time our eyes met, a little world began in my heart.',
    'That café moment felt like the rest of the world had disappeared.',
    'Every mile was worth it just to be there with you.',
    'Your birthday became a day I will keep close forever.',
    'Holding your hand for the first time is a feeling I still treasure.',
    'Looking into your eyes up close made time stand still.',
    'That long hug felt like the safest place in the world.',
    'From our first glance to all the days ahead, I choose you.',
  ],
  constellationFinalMessage: '',
  heroVideoFit: 'cover',
  heroVideoRotation: -90,
  eyeImageRotation: 'auto',
};

/**
 * Default static asset locations.
 * Place your original files inside these exact folders:
 * - Video hero:       public/assets/hero/hero-video.mp4
 * - Video poster:     public/assets/hero/poster.jpg
 * - Background music: public/assets/music/background-music.mp3
 * - Eye photograph:   public/assets/gift/eye.jpg
 * - Surprise image:   public/assets/gift/surprise.jpg
 * - Gallery photos:   src/assets/gallery/*.{jpg,jpeg,png,webp} (auto-discovered)
 */
export const ASSET_PATHS = {
  heroVideo: '/assets/hero/hero-video.mp4',
  heroPoster: '/assets/hero/poster.jpg',
  backgroundMusic: '/assets/music/background-music.mp3',
  eyeImage: '/assets/gift/eye.jpg',
  surpriseImage: '/assets/gift/surprise.jpg',
} as const;
