import React , { useState , useEffect } from 'react';
import { Alert } from 'react-native';
import * as Location from 'expo-location';
import { StyleSheet, Text, View } from 'react-native';
import { Accelerometer } from 'expo-sensors';

type geoLocationType = {
  x: number,
  y: number,
  z: number
}

export default function App() {

  const [ data , setData ] = useState( { x: 0 , y: 0 , z: 0 } )
  const [ location , setLocation ] = useState<null|Location.LocationObject>(null);
  const [ errorMsg , setErrorMsg ] = useState<null|String>(null)

  useEffect(() => {
  const subscription = Accelerometer.addListener(accelerometerData => {
    setData(accelerometerData);
    checkForFall(accelerometerData)
  });
  return () => subscription.remove();
}, []);

  useEffect(() => {
    (async () => {
    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      setErrorMsg('Permissão de localização negada');
      return;
    }
  })();
}, []);

const alertFall = (location: Location.LocationObject) => {
  Alert.alert(
    "Queda Detectada",
    `Localização: ${location.coords.latitude}, ${location.coords.longitude}`,
    [{ text: "OK" }]
  );
};

const checkForFall = async  ({ x, y, z }: geoLocationType) => {
  const limit = 1.5; //1 é o valor da gravidade
  if (Math.abs(x) > limit || Math.abs(y) > limit || Math.abs(z) > limit) {
    let location = await Location.getCurrentPositionAsync({});
    setLocation(location);
    alertFall(location);
  }
};

  return (
    <View style={styles.container}>
      <Text style={styles.text}>Detector de Quedas</Text>
      <Text style={styles.text}>
  Aceleração: X: {data.x.toFixed(2)}, Y: {data.y.toFixed(2)}, Z: {data.z.toFixed(2)}
      </Text>
      <Text style={styles.text}>
        {errorMsg ? errorMsg : 'Permissão concedida'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5FCFF',
  },
  text: {
    fontSize: 18,
    textAlign: 'center',
    margin: 10,
  },
});
