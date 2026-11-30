import * as Location from 'expo-location';
export function watchForeground(callback:(value:Location.LocationObject)=>void){
  return Location.watchPositionAsync({accuracy:Location.Accuracy.High,distanceInterval:5},callback);
}
