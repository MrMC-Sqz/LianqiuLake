"""Check the standalone site or pass a published URL as the first argument."""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

# Coordinates intentionally independent of path generation. Walking on grass
# is allowed in the game, so test pavement coverage separately from collision.
ROUTES = {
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
    "Island gate and courtyard": [[434,578.52],[431.4,578.12],[427.68,576.03],[422.9,575.4],[413.1,576.42],[401,572.5],[398.35,563.29],[382.59,567.87],[376.7,568.37],[373.33,565.81],[369.5,552.72],[367.1,548.52],[365.61,539.89],[367.39,536.67],[410.21,524.22],[413.44,525.98],[416.8,534.07],[417.03,538.89],[420.82,552],[419.35,555.97],[414.11,558.71],[398.35,563.29]],
    "Island twin porticoes": [[365.42,530.26],[376.03,527.18],[380.59,542.83],[402.37,536.49],[397.82,520.84],[408.44,517.75]],
    "Island west bank": [[366,546],[350,547],[341,546],[338.5,545]],
    "B south arcade": [[1330.21, 727], [1330.21, 721.59], [1331.47, 718.05], [1333.68, 716.75], [1339.19, 715.65], [1345.94, 711.41], [1358, 701]],
}
STONE = ["F quay to canal", "G canal to bean", "F approach", "G approach",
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
       if(checkStone){
         stones++;
         if(!paved(x,z)) errors.push([name,"bare ground",x,z]);
       }
       h=y; top=Math.max(top,y); points++;
     }
   }
   if(name==="H terrace return" && (top<10.4 || h>2.7)) errors.push([name,top,h]);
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
 return [points, stones, errors.slice(0,6), renderer.getContext().getError()];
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
        points, stones, bad, gl = page.evaluate(CHECK, [ROUTES, STONE])
        browser.close()
        print(f"{len(ROUTES)} routes, {points} floor checks, {stones} stone checks")
        if bad or gl or errors:
            raise RuntimeError((bad, gl, errors))


if __name__ == "__main__":
    main()
