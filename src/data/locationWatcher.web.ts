import type {LocationObject} from 'expo-location';
export async function watchForeground(callback:(value:LocationObject)=>void){
  const id=navigator.geolocation.watchPosition(position=>callback({timestamp:position.timestamp,coords:{latitude:position.coords.latitude,longitude:position.coords.longitude,altitude:position.coords.altitude,accuracy:position.coords.accuracy,altitudeAccuracy:position.coords.altitudeAccuracy,heading:position.coords.heading,speed:position.coords.speed}}),()=>{}, {enableHighAccuracy:true,maximumAge:0,timeout:15000});
  return {remove(){navigator.geolocation.clearWatch(id)}};
}
