"""Check the standalone site or pass a published URL as the first argument."""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

# Coordinates intentionally independent of path generation. Walking on grass
# is allowed in the game, so test pavement coverage separately from collision.
ROUTES = {
    "H to C arch and return": [[969,551],[969,553],[970,563],[973,574],[976.8,587],[978,598],[978,650],[978,663.4],[978,650],[978,598],[976.8,587],[973,574],[970,563],[969,553],[969,551]],
    "A upper east": [[1196,362],[1177.6,361.3],[1172,365],[1162,402],[1160.4,406],[1158.3,408.5],[1153,408.9],[1134.6,404],[1133,405],[1119.5,405]],
    "A west stair": [[951,358],[964,358],[956,338],[1006,338],[1019,338],[1019,367],[1021,373],[1026,377.6],[1035,379],[1064,384.2],[1071.2,388],[1096,394],[1116,399.5]],
    "A flower court": [[1119.5,422],[1119.5,405],[1106,405],[1102.7,395.7],[1096,394],[1097.4,386.8],[1103.3,362.8]],
    "E stream east": [[246,574.4],[240.5,573.9],[234,577.4],[230.3,581.3],[230,582],[230,605.6],[229.3,608],[228,607.9],[216,607.9],[216,562.2]],
    "E creek to grove": [[216,608],[216,613],[221,615],[219.3,619.2],[195.5,644.1],[189.7,654.2]],
    "D canopy": [[471,595.3],[477.6,584],[481.7,585.5],[483.2,585.5]],
    "C green": [[863.4,663.4],[860.7,670.6],[856.1,673.9],[852.2,674.6],[848.3,673.9],[843.6,670.6],[841,663.4],[843.6,656.1],[848.3,652.9],[852.2,652.2],[856.1,652.9],[860.7,656.1],[863.4,663.4]],
    "Water town lane": [[1244.5,532],[1224.6,532],[1207,532],[1206.5,542],[1204.5,553.5],[1202.2,563.5],[1196.8,573],[1190.1,584.5],[1175.8,599.2],[1165.3,610],[1159.8,614.1],[1148.1,620.5],[1146,637.3],[1146,656.8]],
    "Boathouse south": [[1156.6,577.7],[1159.9,577.7],[1161.4,578.2],[1161.5,582.7],[1162.7,586.7],[1164,585.9],[1169.5,590.25],[1173,591.45],[1175.6,592.5],[1179.6,595.3]],
    "Water town arch": [[1200,567.3],[1205,565.6],[1214,565.5],[1241,565.5]],
    "Water town gallery": [[1131,622],[1148.1,620.5]],
    "Boathouse north": [[1180.5,534.6],[1184.2,534.6],[1186.5,534.8],[1188.9,539],[1197,538.5],[1206.6,538.7]],
    "B inner bank": [[1134.7,658.8],[1145.7,656.4],[1156.8,653.9],[1167.8,650],[1185,641.3],[1200.4,630.2],[1213.9,616.8],[1228.2,596.6],[1237.6,575.4],[1241.7,560.3],[1243.6,546.4],[1243.8,533.1],[1242.9,520.3]],
    "G landing to Moon": [[631.8,392],[631.8,427],[629,433],[629,436],[629.4,453],[618.426,484],[608.868,511],[601.88,530.75]],
    "G quay stairs": [[635.32,480.7],[635.32,476],[635.32,454],[634.6,448.4],[631.8,442.9],[631.8,435.5]],
    "F square terraces": [[173,391],[199,392],[208,392.8],[228,392.8],[252,393.9],[262,394],[263.55,394],[263.55,384.35],[287.92,384.35],[289.45,394],[306,394]],
    "F reflecting pool south": [[263.55,394],[263.55,403.36],[287.92,403.36],[289.45,394]],
    "G uphill walk": [[573.2,391.8],[568.4,385.6],[565.4,378.4],[564.5,372.6],[564.5,334.6]],
    "F to G north bridge": [[432,293.5],[440,291.65],[480,291.65],[490,293.5]],
    "F to G rail side": [[388.4,340.8],[399.1,337.9],[408.2,333],[414.6,330.9],[420.9,331.2],[426.8,333.9],[433.3,337.4],[435.6,338.65],[459.21,351.25],[462,352.7],[480.3,360.71],[490.7,366.15],[496.4,371.1],[510,384.7]],
    "F quay to canal": [[330,398.6],[375.5,398.5],[383.4,397.3],[389.4,394.9],[395.3,390.6],[403.5,383.2],[410.7,375.3],[417,367.5],[422.4,359.8],[426.6,352.7],[430.2,345.6],[433.3,337.4],[437.7,324.1],[441,311.7],[443.7,300.9],[445,291.65]],
    "G canal to bean": [[474.5,291.65],[473.7,299.6],[471.7,310.6],[468.3,323.5],[464.3,337.5],[462.1,346.4],[462,352.7],[464.6,361.2],[469.5,367.7],[478.6,374.4],[510,395.65],[531.85,413.05],[546.9,428.2]],
    "F quay east spur": [[368.6,398.5],[368.6,407.84]],
    "F approach": [[388.4,340.8],[399.1,337.9],[408.2,333],[414.6,330.9],[420.9,331.2],[426.8,333.9],[433.3,337.4],[436,338.85]],
    "G approach": [[458.7,351],[462,352.7],[480.3,360.71],[490.7,366.15],[496.4,371.1],[510,384.7]],
    "H terrace return": [[868.651, 538.003], [861.152, 546.852], [868.956, 553.466], [863.286, 560.157], [849.493, 548.468], [841.864, 542.003], [847.508, 535.343], [854.679, 541.42], [851.861, 544.746], [858.01, 549.957], [851.861, 544.746], [854.679, 541.42], [847.508, 535.343], [841.864, 542.003], [849.493, 548.468], [863.286, 560.157], [868.956, 553.466], [861.152, 546.852], [868.651, 538.003]],
    "G main shore walk": [[510, 384.7], [541.4, 416], [560, 434.68], [593, 467.6]],
    "G inner shore walk": [[518.8, 400.2], [547, 428.22], [582.8, 463]],
    "G bridgehead": [[568, 413.1], [541, 413.1], [530.25, 413.9]],
    "G timber jetty": [[564.3, 446.65], [571.9, 451.09], [575.32, 455.8], [575.74, 469.21]],
    "C timber jetty": [[1090.8, 614.95], [1087.7, 611.5], [1086.8, 607.36], [1086.8, 596.12]],
    "D rail to courtyard": [[710.2, 541.8], [710.2, 618.4], [661, 618.3], [661.4, 623.2], [663, 626.6], [665.9, 630.5], [669.25, 635.75], [669.13, 642.6], [665.4, 648.8], [662.8, 653.3], [662.1, 658.2], [664.8, 667]],
    "D east arcade": [[695, 618.3], [695, 622.55], [689.32, 622.68], [686.14, 625.79], [685.71, 630.55], [684.32, 635.2], [679.5, 638.98], [669, 639]],
    "D to C stone path": [[777, 546], [785.45, 550.75], [793.8, 555.84], [801.5, 561.16], [814.8, 574.2], [830.2, 585.9], [846.2, 594.7], [865.1, 601.8], [883, 605.6], [901.2, 606.9]],
    "D to C timber path": [[777.3, 543.46], [785.2, 547.59], [792.82, 552.16], [799.63, 556.64], [806.76, 562.15], [815.44, 570.12], [830.26, 581.33], [839.3, 586.72], [846.7, 590.47], [858.8, 595.46], [868.68, 598.59], [879.38, 601]],
    "A east gate": [[1256.3, 362], [1245, 362], [1195.8, 362]],
    "A3 covered walk": [[1218.73, 426.16], [1187, 426.6], [1167, 426.6], [1162.7, 426.6], [1160, 424.5]],
    "G east crossing": [[546.2,413.1],[545,406.8],[542.51,399.64],[542.18,394.46],[544.62,389.67],[550.47,385.52],[553.6,379.8]],
    "G glazed well": [[545, 406.8], [542.32, 399.25], [536.65, 398.84], [531.12, 397.64], [525.26, 395.21], [522.26, 392.36], [521.43, 389.09], [523.34, 384.02], [527.74, 380.22], [532.68, 372.5]],
    "H shell hall": [[997.9, 502.7], [1002.7, 504.6], [1006.05, 510.8], [1006.05, 519.92], [1007.2, 529.4], [1009.3, 539.7]],
    "D bridge corner": [[774.7, 617.7], [776.5, 601.3], [778.64, 588.5], [780.13, 585.46], [785.74, 581.04], [787.38, 578.61], [787.48, 576.31], [786.42, 573.99], [785.14, 570.3], [786.2, 564.19], [789.8, 553.1]],
    "A track crossing": [[1162, 448.76], [1165.55, 449.81], [1168.56, 448.79], [1170.75, 447.04], [1172.45, 443.42], [1174.15, 439.79], [1176.44, 437.44], [1179.83, 437.26], [1184.63, 439.11], [1191.55, 444.37], [1197.91, 447.86], [1203.67, 448.29], [1207.4, 446.8]],
    "Island gate and courtyard": [[434,578.52],[431.4,578.12],[427.59,575.15],[422.5,572.3],[417.2,568.6],[414.46,563.59],[395.35,569.84],[388.24,570.93],[384.24,568.66],[379.98,555.71],[377.21,551.67],[375.63,543.03],[377.86,539.57],[429.79,522.59],[433.64,524.06],[437.47,531.96],[437.62,536.86],[441.83,549.83],[439.96,554.02],[433.57,557.34],[414.46,563.59]],
    "Island twin porticoes": [[376.77,532.87],[388.54,529.03],[390.62,535.39],[417.04,526.76],[414.95,520.39],[426.72,516.54]],
    "Island west bank": [[373,548],[366,548],[362,548],[359,548]],
    "B south arcade": [[1330.21, 727], [1330.21, 721.59], [1331.47, 718.05], [1333.68, 716.75], [1339.19, 715.65], [1345.94, 711.41], [1358, 701]],
}
STONE = ["A upper east", "A west stair", "A flower court", "C green", "D canopy", "E creek to grove",
         "B inner bank", "F quay to canal", "G canal to bean", "F approach", "G approach",
         "Island gate and courtyard", "G main shore walk", "G inner shore walk", "H shell hall",
         "D bridge corner", "A track crossing", "B south arcade", "G glazed well", "G east crossing"]

CHECK = """([routes, stone]) => {
 const patches = pavingPlan.shapes.map(([coords, ends]) => {
   let start = 0;
   return ends.map(end => {
     const ring = [];
     for (; start < end; start++) ring.push([coords[start*2]/100,coords[start*2+1]/100]);
     return {ring, rect: bounds(ring)};
   });
 });
 const paved = (x,z) => patches.some(p => p.reduce((inside,{ring,rect:[l,t,r,b]}) =>
     x>=l && x<=r && z>=t && z<=b && contains(ring,x,z) ? !inside : inside, false));
 let points = 0, stones = 0, errors = [];
 for(const [name,line] of Object.entries(routes)){
   let h, top = 0;
   const checkStone = stone.includes(name);
   for(let i=1;i<line.length;i++){
     const a=line[i-1],b=line[i],n=Math.ceil(pathDistance(a,b)*7);
     for(let j=0;j<=n;j++){
       const x=mix(a[0],b[0],j/n), z=mix(a[1],b[1],j/n);
       const y=footing(x,z,(h??0)+1.72);
       if(y===null || !Number.isFinite(y) || (h!==undefined && Math.abs(y-h)>.355))
         errors.push([name,"blocked or step",x,z,h,y]);
       // Each staircase is built out of separate solid treads.
       if(checkStone&&stairAt(x,z)===undefined){
         stones++;
         if(!paved(x,z)) errors.push([name,"bare ground",x,z]);
       }
       h=y; top=Math.max(top,y); points++;
     }
   }
   if(name==="H terrace return" && (top<10.4 || h>2.7)) errors.push([name,top,h]);
 }
 // Both cross canals and the continuous water strip behind the houses.
 for(const [x,z] of [[1196,558.4],[1214,558.4],[1165,597],[1180,610],[1233,544],[1214,599],[1136,646]]){
   if(landHere(x,z)||floorAt(x,z,4.1)!==null) errors.push(["B water",x,z]);
 }
 for(const [x,z] of [[1233,532],[1203.35,558.5],[1170.55,604.6],[1146,645],[1229,565.5]]){
   if(landHere(x,z)||!(footing(x,z,4.1)>ground+.29)) errors.push(["B spans",x,z]);
 }
 // Water under the original island must stay open. Distinguish a new
 // crossing from a path that merely ends on dry land at either bank.
 for (const [x,z] of [[452,399],[435,390],[448,368]]) {
   if (landHere(x,z) || floorAt(x,z,4.1)!==null) errors.push(["F/G water",x,z]);
 }
 for (const [x,z] of [[470,380],[481,391],[490,399]]) {
   if (regionAt(x,z)!=="G") errors.push(["G headland",x,z]);
 }
 for (const [x,z] of [[460,291.65],[447.405,344.95]]) {
   if (landHere(x,z) || !(footing(x,z,4.4)>ground+.42)) errors.push(["F/G span",x,z]);
 }
 // Guard the slope distribution as well as the height of each landing.
 // Skip stair treads, structures, open water and independent decks.
 // Both ends of a sample must be on the continuous grade.
 const slopes=Object.fromEntries(Array.from("ABCDEFGH",zone=>[zone,[]])),grades={};
 const road=(x,z,y)=>!obstructed(x,y+1.62,z,.27)&&stairAt(x,z)===undefined&&
   gardenFloor(x,z,y+1.72)===undefined&&landHere(x,z)&&Math.abs(floorAt(x,z,y+1.72)-y)<=.25;
 for(const [a,b] of streets){
   const list=slopes[regionAt(...a)],len=pathDistance(a,b);
   if(!list||len<.05)continue;
   const n=Math.ceil(len);
   let prev=hillAt(...a),valid=road(...a,prev);
   for(let j=1;j<=n;j++){
     const x=mix(a[0],b[0],j/n),z=mix(a[1],b[1],j/n),y=hillAt(x,z);
     const current=road(x,z,y);
     if(valid&&current)list.push(Math.abs(y-prev)*n/len);
     prev=y; valid=current;
   }
 }
 for(const [zone,list] of Object.entries(slopes)){
   list.sort((a,b)=>a-b);
   const p95=list[Math.floor(.95*(list.length-1))];
   grades[zone]=[list.length,Math.round(1000*p95)/10];
   if(list.length<1000||!Number.isFinite(p95)||p95>.13||list.at(-1)>.20)errors.push(["grade",zone,p95,list.at(-1)]);
 }
 for(const [x,z,level] of [[205,392.8,5.74],[239,394,1.83],[264,394,0],
                            [629.4,453,6.5],[635.32,478,0],[564.5,334.6,5.28]]){
   const y=hillAt(x,z)-ground;
   if(Math.abs(y-level)>.25) errors.push(["landing",x,z,y,level]);
 }
 if(Math.abs(crossings[2].atZ(648).y-surfaceY(978,648))>.13)errors.push(['C bridge lip']);
 if(Math.abs(surfaceY(1116,399.5)-20)>.1 || Math.abs(clockApex-ground-77.5)>.01)errors.push(["A levels"]);
 if(siteLevel.E8-siteLevel.E12<5 || siteLevel.E8<13 || surfaceY(216,608)<13)errors.push(["E forest"]);
 if(Math.abs(surfaceY(216,608)-surfaceY(230,608))>.21)errors.push(["E stream bridge"]);
 if(siteLevel.D6<8 || siteLevel.G20<7 || siteLevel.B13-siteLevel.B5<6)errors.push(["terraces"]);
 if(footing(275.5,394,4.12)!==null)errors.push(["F basin"]);
 return [points, stones, errors.slice(0,6), renderer.getContext().getError(), grades];
}"""


def main():
    url = sys.argv[1] if len(sys.argv) > 1 else (
        Path(__file__).resolve().parents[1] / 'index.html').as_uri()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome")
        page = browser.new_page(offline=url.startswith("file:"))
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.on("console", lambda msg: errors.append(msg.text)
                if msg.type == "error" or "rebuilding" in msg.text else None)
        page.goto(url + "#garden-bean")
        page.wait_for_function("document.getElementById('loading').hidden")
        assert page.evaluate("lastPOI === firstGarden+6 && mode === 'walk'")
        points, stones, bad, gl, grades = page.evaluate(CHECK, [ROUTES, STONE])
        browser.close()
        print(f"{len(ROUTES)} routes, {points} floor checks, {stones} stone checks")
        for zone, (samples, p95) in grades.items():
            print(f"{zone} road grades, {samples} samples, p95 {p95}%")
        if bad or gl or errors:
            raise RuntimeError((bad, gl, errors))


if __name__ == "__main__":
    main()
