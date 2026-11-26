import { useEffect, useState, useRef } from 'react';
import { StyleSheet, View, Text , Alert} from 'react-native';
import * as Location from 'expo-location';
import MapView, { Marker } from 'react-native-maps';
import { explorationPoints } from '../Data/explorationPoints';
import type { RootStackScreenProps } from './types'; 
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from './types';
import { getDistance, computeDestinationPoint } from 'geolib';
import { useMissions } from '../Context/MissionsContext';

const MaxDistance = 75;

type EncounterPoint = {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  description: string;
  type: string;
};


export default function MapScreen() {
  
  const [location, setLocation] =
    useState<Location.LocationObject | null>(null);
  
  const [selectedPoint, setSelectedPoint] =
    useState<(typeof explorationPoints)[number] | null>(null);
    
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const { recordExploration } = useMissions();
  
  useEffect(() => {
    let isMounted = true;
    let locationSubscription: Location.LocationSubscription | null = null;

    const startLocationUpdates = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        if (isMounted) {
          Alert.alert(
            'Location permission',
            'Cfyde needs your location to generate encounters.'
          );
        }
        return;
      }
        // Get the initial position
      const currentLocation =
        await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
        });

        if (!isMounted) return;

        setLocation(currentLocation);

        // Start receiving location updates
        locationSubscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: 5000,
          distanceInterval: 5,
        },
        (newLocation) => {
          if (isMounted) {
            setLocation(newLocation);
          }
        }
      );

      if (!isMounted) {
        locationSubscription.remove();
      }
    } catch (error) {
      if (isMounted) {
        Alert.alert(
         'Location error',
         'Unable to update your location.'
        );
      }
    }
  };

  startLocationUpdates();
  // Stop GPS updates when leaving the screen
  return () => {
    isMounted = false;
    locationSubscription?.remove();
  };
  }, []);


  const encounter = (point: EncounterPoint) => {
    if (!location) {
      Alert.alert("Oh no!", "Unable to find your location.");
      return;
    }

    const distance = getDistance(
    {
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
    },
    {
      latitude: point.latitude,
      longitude: point.longitude,
    }
  );

    if (distance <= MaxDistance) {
      recordExploration(point.id);
      navigation.navigate('Encounter');
    } else {
      Alert.alert("Oh no!", "You are too far away.");
    }
  };
  
  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        initialRegion={{
          latitude: 60.200692,
          longitude: 24.934302,
          latitudeDelta: 0.0322,
          longitudeDelta: 0.0221,
        }}
        showsUserLocation={true}
      >
        {location && (
          <Marker
            coordinate={{
              latitude: location.coords.latitude,
              longitude: location.coords.longitude,
            }}
            title="Your location"
            description="You are here!"
            pinColor="green"
          />
        )}
        {explorationPoints.map((point) => (
        <Marker
          key={point.id}
          coordinate={{
            latitude: point.latitude,
            longitude: point.longitude,
          }}
          title={point.name}
          description={point.description}
          pinColor="purple"
          onPress={() => {
            setSelectedPoint(point);
            encounter(point);
          }}
        />
        ))}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
});