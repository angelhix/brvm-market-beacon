export type Stock = { symbol: string; name: string; sector: string; price: number; change: number };
// Snapshot of BRVM closing prices (static demo data, not live).
export const STOCKS: Stock[] = [
  ["ABJC","Servair Abidjan","Distribution",3220,-2.3],["BICC","BICI Côte d'Ivoire","Finance",32800,3.5],
  ["BOAB","Bank of Africa Bénin","Finance",9400,-1.1],["BOAC","Bank of Africa CI","Finance",11990,0],
  ["CIEC","CIE Côte d'Ivoire","Services publics",5100,2],["ECOC","Ecobank CI","Finance",15500,-0.7],
  ["NSBC","NSIA Banque CI","Finance",17005,-0.6],["NTLC","Nestlé CI","Consommation",13150,0],
  ["ONTBF","Onatel Burkina","Télécoms",2900,0],["ORAC","Orange CI","Télécoms",19500,-2.5],
  ["PALC","Palm CI","Agriculture",7645,0],["SGBC","Société Générale CI","Finance",38850,-0.1],
  ["SHEC","Vivo Energy CI","Énergie",2170,6.9],["SIBC","SIB","Finance",8890,1],
  ["SLBC","Solibra","Consommation",42950,0],["SMBC","SMB","Industrie",18000,0],
  ["SNTS","Sonatel","Télécoms",4110,-2],["SOGC","SOGB","Agriculture",7850,-0.4],
  ["STBC","SITAB","Consommation",21450,0.9],["TTLC","TotalEnergies CI","Énergie",3100,0.2],
  ["UNLC","Unilever CI","Consommation",46500,-1.1],
].map(([symbol,name,sector,price,change]) => ({ symbol, name, sector, price, change } as Stock));
export const priceOf = (s: string) => STOCKS.find((x) => x.symbol === s)?.price ?? 0;
export const fcfa = (n: number) => `${Math.round(n).toLocaleString("fr-FR")} FCFA`;
export const pct = (n: number) => `${n > 0 ? "+" : ""}${n.toLocaleString("fr-FR", { maximumFractionDigits: 2 })} %`;
