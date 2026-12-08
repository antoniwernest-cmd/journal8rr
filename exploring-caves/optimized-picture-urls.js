/* Reuse cached external atlases in inline SVG. Stored item definitions and report keys stay unchanged. */
const cavePictureBeforeOptimized=pictureSVG;pictureSVG=function(task,...args){return cavePictureBeforeOptimized(task,...args).replaceAll(task.atlas,caveMediaURL(task.atlas));};
const caveDiagramBeforeOptimized=bikeDiagramSVG;bikeDiagramSVG=function(...args){return caveDiagramBeforeOptimized(...args).replaceAll('assets/illustrations/diagram.png',caveMediaURL('assets/illustrations/diagram.png'));};
