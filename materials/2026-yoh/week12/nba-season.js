// NBA.com Players Traditional, 2026–27 regular season per game, accessed 2026-12-14 JST.
(() => {
  const players = [
    { name:'Luka Dončić', label:'Luka', team:'LAL', games:21, minutes:36.5, points:35.9, assists:7.9 },
    { name:'Victor Wembanyama', label:'Wemby', team:'SAS', games:24, minutes:31.7, points:32.2, assists:3.3 },
    { name:'Rui Hachimura', label:'八村塁', team:'LAC', games:21, minutes:30.2, points:14.4, assists:1.7 },
    { name:'Giannis Antetokounmpo', label:'Giannis', team:'MIA', games:22, minutes:32.2, points:27.9, assists:5.2 },
    { name:'Stephen Curry', label:'Steph', team:'GSW', games:13, minutes:27.0, points:28.6, assists:3.8 },
    { name:'Nikola Jokić', label:'Jokić', team:'DEN', games:23, minutes:36.4, points:23.8, assists:8.9 }
  ];
  const season = '2026–27';
  const accessed = '2026-12-14';
  const source = 'https://www.nba.com/stats/players/traditional?Season=2026-27';
  const data = { players, season, accessed, source };
  if (typeof module === 'object' && module.exports) module.exports = data;
  else window.StatsBNbaSeason = data;
})();
