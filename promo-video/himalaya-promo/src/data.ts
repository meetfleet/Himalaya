// Real output of: python himalaya.py -status -title hespress.com
// captured on Nov 29, 2026. The progress-bar lines are tqdm's own
// formatting for a 59-column terminal (the width shown in the video).
export const SCAN = {
  command: "python himalaya.py -status -title hespress.com",
  results: [
    {
      url: "http://hespress.com",
      status: 200,
      title: "Hespress - هسبريس جريدة إلكترونية مغربية",
    },
    {
      url: "https://hespress.com",
      status: 200,
      title: "Hespress - هسبريس جريدة إلكترونية مغربية",
    },
  ],
  bars: [
    "Checking URLs:   0%|            | 0/2 [00:00<?, ?request/s]",
    "Checking URLs:  50%|██  | 1/2 [00:00<00:00,  2.56request/s]",
    "Checking URLs: 100%|████| 2/2 [00:00<00:00,  2.57request/s]",
  ],
  date: "Nov 29, 2026",
};
