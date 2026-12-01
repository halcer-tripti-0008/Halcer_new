export interface Client {
  name: string;
  /** File in public/assets/logos (e.g. "nec.svg"), or the path of a logo uploaded in the admin panel ("/media/…"). */
  file: string;
  /** Artwork width / height, used on phones and tablets to give every logo the same visual weight. */
  ratio: number;
  /** Company website the logo links to. */
  url: string;
}

/** Address of a client's logo. */
export const logoSrc = (file: string) => (file.startsWith("/") ? file : `/assets/logos/${file}`);

export const CLIENTS: Client[] = [
  { name: "NEC", file: "nec.svg", ratio: 3.750, url: "https://group.nec/global/en/" },
  { name: "StatusNeo", file: "statusneo.svg", ratio: 4.283, url: "https://statusneo.com/" },
  { name: "Robosoft Technologies", file: "robosoft.svg", ratio: 7.626, url: "https://www.robosoftin.com/" },
  { name: "AB InBev", file: "abinbev.svg", ratio: 5.308, url: "https://www.ab-inbev.com/" },
  { name: "Turing", file: "turing.svg", ratio: 6.368, url: "https://www.turing.com/" },
  { name: "Kotak Mutual Fund", file: "kotak.svg", ratio: 2.173, url: "https://www.kotakmf.com/" },
  { name: "HHM Hotels", file: "hhm-hotels.webp", ratio: 0.673, url: "https://www.hhmhotels.com/" },
  { name: "Saviant", file: "saviant.svg", ratio: 1.646, url: "https://www.saviantconsulting.com/" },
  { name: "MCB", file: "logo-9.svg", ratio: 1.142, url: "https://mcb.mu/" },
  { name: "GrowIndigo", file: "growindigo.png", ratio: 2.239, url: "https://www.growindigo.co.in/" },
  { name: "Nimap Infotech", file: "nimap.svg", ratio: 3.189, url: "https://nimapinfotech.com/" },
  { name: "Kitman Labs", file: "kitman-labs.svg", ratio: 8.581, url: "https://www.kitmanlabs.com/" },
  { name: "TALN", file: "taln.png", ratio: 3.366, url: "https://taln.cloud/" },
  { name: "Dentsu", file: "dentsu.png", ratio: 4.750, url: "https://www.dentsu.com/" },
  { name: "Yodaplus", file: "yodaplus.svg", ratio: 4.250, url: "https://yodaplus.com/" },
  { name: "LaunchLab", file: "launchlab.png", ratio: 3.926, url: "https://launchlab.in/" },
];
