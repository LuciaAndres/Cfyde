
import { useEffect, useState, useRef } from 'react';
import { StyleSheet, View, Alert } from 'react-native';
import * as Location from 'expo-location';
import MapView, { Marker, Region } from 'react-native-maps';
import { explorationPoints } from '../Data/explorationPoints';
import type { RootStackParamList } from './types';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { getDistance, computeDestinationPoint } from 'geolib';
import { useMissions, } from '../Context/MissionsContext';

const MaxDistance =300;
const GenerationRadius = 500;
const RegenerationDistance = 400;
const MinimumPointDistance = 80;
const NumberOfRandomPoints = 5;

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

    const [randomPoints, setRandomPoints] =
        useState<EncounterPoint[]>([]);

    const [region, setRegion] = useState<Region>({
        latitude: 60.200692,
        longitude: 24.934302,
        latitudeDelta: 0.0322,
        longitudeDelta: 0.0221,
    });

    const generationOrigin = useRef<{
        latitude: number;
        longitude: number;
    } | null>(null);

    const navigation =
        useNavigation<NativeStackNavigationProp<RootStackParamList>>();

    const { recordExploration , completedPoints } = useMissions();

    // Request location permission and start GPS updates
    useEffect(() => {
        let isMounted = true;
        let locationSubscription: Location.LocationSubscription | null = null;

        const startLocationUpdates = async () => {
            try {
                const { status } =
                    await Location.requestForegroundPermissionsAsync();

                if (status !== 'granted') {
                    if (isMounted) {
                        Alert.alert(
                            'Location permission',
                            'Cfyde needs your location to generate encounters.'
                        );
                    }
                    return;
                }

                const currentLocation =
                    await Location.getCurrentPositionAsync({
                        accuracy: Location.Accuracy.High,
                    });

                if (!isMounted) return;

                setLocation(currentLocation);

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

        return () => {
            isMounted = false;
            locationSubscription?.remove();
        };
    }, []);

    // Generate random exploration points around the player
    useEffect(() => {
        if (!location) return;

        const currentPosition = {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
        };

        let shouldGenerate = false;

        if (!generationOrigin.current) {
            shouldGenerate = true;
        } else {
            const distanceFromOrigin = getDistance(
                generationOrigin.current,
                currentPosition
            );

            if (distanceFromOrigin >= RegenerationDistance) {
                shouldGenerate = true;
            }
        }

        if (!shouldGenerate) return;

        generationOrigin.current = currentPosition;

        const newPoints: EncounterPoint[] = [];

        for (let i = 0; i < NumberOfRandomPoints; i++) {
            let generatedPoint: EncounterPoint | null = null;

            for (let attempt = 0; attempt < 50; attempt++) {
                const distance =
                    100 + Math.random() * (GenerationRadius - 100);

                const bearing = Math.random() * 360;

                const destination = computeDestinationPoint(
                    currentPosition,
                    distance,
                    bearing
                );

                const candidate = {
                    latitude: destination.latitude,
                    longitude: destination.longitude,
                };

                const isFarEnough = newPoints.every((point) => {
                    return (
                        getDistance(candidate, {
                            latitude: point.latitude,
                            longitude: point.longitude,
                        }) >= MinimumPointDistance
                    );
                });

                if (isFarEnough) {
                    generatedPoint = {
                        id: `random-${Date.now()}-${i}`,
                        name: 'Unknown Encounter',
                        latitude: candidate.latitude,
                        longitude: candidate.longitude,
                        description: 'A mysterious creature might be nearby.',
                        type: 'random',
                    };

                    break;
                }
            }

            if (generatedPoint) {
                newPoints.push(generatedPoint);
            }
        }

        setRandomPoints(newPoints);

        // Center the map around the player
        setRegion({
            latitude: currentPosition.latitude,
            longitude: currentPosition.longitude,
            latitudeDelta: 0.012,
            longitudeDelta: 0.012,
        });
    }, [location]);

    const encounter = (point: EncounterPoint) => {
        if (completedPoints.includes(point.id)) {
            return;
        }
        if (!location) {
            Alert.alert('Oh no!', 'Unable to find your location.');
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

            navigation.navigate('Encounter', {
                pointId: point.id,
            });
        } else {
            Alert.alert('Oh no!', 'You are too far away.');
        }
    };

    const allPoints: EncounterPoint[] = [
        ...explorationPoints,
        ...randomPoints,
    ].filter(point => !completedPoints.includes(point.id));

    return (
        <View style={styles.container}>
            <MapView
                style={styles.map}
                region={region}
                onRegionChangeComplete={setRegion}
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

                {allPoints.map((point) => (
                    <Marker
                        key={point.id}
                        coordinate={{
                            latitude: point.latitude,
                            longitude: point.longitude,
                        }}
                        title={point.name}
                        description={point.description}
                        pinColor={
                            point.type === 'random' ? 'orange' : 'purple'
                        }
                        onPress={() => encounter(point)}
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
