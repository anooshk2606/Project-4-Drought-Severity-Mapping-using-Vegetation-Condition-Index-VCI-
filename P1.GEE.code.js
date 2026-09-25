var aoi = ee.FeatureCollection(
  'projects/my-project-17036/assets/Malappuram_District'
);

Map.centerObject(aoi, 10);

Map.addLayer(aoi, {
  color: 'red'
}, 'AOI');

var ndvi = ee.ImageCollection("MODIS/006/MOD13Q1")
  .filterBounds(aoi)
  .filterDate('2015-01-01', '2023-12-31')
  .select('NDVI');

var ndvi_min = ndvi.min();
var ndvi_max = ndvi.max();

var ndvi_current = ndvi.filterDate('2023-01-01', '2023-12-31').mean();


var vci = ndvi_current
  .subtract(ndvi_min)
  .divide(ndvi_max.subtract(ndvi_min))
  .rename('VCI')
  .clip(aoi);


Map.addLayer(vci, {
  min: 0,
  max: 1,
  palette: ['red', 'yellow', 'green']
}, 'VCI');


var stats = vci.reduceRegion({
  reducer: ee.Reducer.mean(),
  geometry: aoi.geometry(),
  scale: 250,
  maxPixels: 1e13
});

print('Mean VCI:', stats);


Export.image.toDrive({
  image: vci,
  description: 'VCI_Drought_Map',
  folder: 'GEE',
  fileNamePrefix: 'Malappuram_VCI',
  region: aoi.geometry(),
  scale: 250,
  maxPixels: 1e13
});