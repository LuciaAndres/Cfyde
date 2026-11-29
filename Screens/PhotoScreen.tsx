
import React, { useRef, useState } from 'react';
import { View, Text, Image, Pressable, StyleSheet, Alert, ScrollView,} from 'react-native';
import ViewShot from 'react-native-view-shot';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as MediaLibrary from 'expo-media-library/legacy';

import { beasts } from '../Data/beasts';
import { useCapturedBeasts } from '../Context/CapturedBeastsContext';

export default function PhotosScreen() {
    const cameraRef = useRef<CameraView>(null);

    const [cameraPermission, requestCameraPermission] =
        useCameraPermissions();

    const { capturedBeasts } = useCapturedBeasts();

    const [selectedBeastId, setSelectedBeastId] = useState<string | null>(
        null
    );

    const photoViewRef = useRef<any>(null);
    const [photoUri, setPhotoUri] = useState<string | null>(null);

    const availableBeasts = beasts.filter(beast =>
        capturedBeasts.some(
            captured =>
                captured.id === beast.id && captured.quantity > 0
        )
    );

    const selectedBeast = beasts.find(
        beast => beast.id === selectedBeastId
    );

    const takePhoto = async () => {
        try {
            if (!cameraRef.current) return;

            const photo = await cameraRef.current.takePictureAsync({
                quality: 0.9,
            });

            if (photo) {
                setPhotoUri(photo.uri);
            }

        } catch (error) {
            console.log('Error taking photo:', error);
            Alert.alert('Error', 'Could not take the photo.');
        }
    };

    const savePhoto = async () => {
        try {
            const permission =
                await MediaLibrary.requestPermissionsAsync(true);

            if (!permission.granted) {
                Alert.alert(
                    'Permission required',
                    'Allow access to save pictures.'
                );
                return;
            }

            const uri = await photoViewRef.current?.capture();

            if (!uri) return;

            await MediaLibrary.saveToLibraryAsync(uri);

            Alert.alert('Photo saved!', 'Your photo has been saved in your phone galery.');

            setPhotoUri(null);

        } catch (error) {
            console.log('Error saving photo:', error);
            Alert.alert('Error', 'Could not save the photo.');
        }
    };

    if (!cameraPermission) {
        return (
            <View style={styles.center}>
                <Text>Loading camera...</Text>
            </View>
        );
    }

    if (!cameraPermission.granted) {
        return (
            <View style={styles.center}>
                <Text style={styles.permissionText}>
                    Cfyde needs access to your camera.
                </Text>

                <Pressable
                    style={styles.button}
                    onPress={requestCameraPermission}
                >
                    <Text style={styles.buttonText}>
                        Grant permission
                    </Text>
                </Pressable>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {photoUri ? (
                <ViewShot
                    ref={photoViewRef}
                    style={styles.camera}
                    options={{
                        format: 'jpg',
                        quality: 0.9,
                    }}
                >
                    <View style={styles.photoPreview}>
                        <Image
                            source={{ uri: photoUri }}
                            style={styles.absoluteFill}
                            resizeMode="cover"
                        />

                        {selectedBeast && (
                            <Image
                                source={selectedBeast.Image}
                                style={styles.beastOverlay}
                                resizeMode="contain"
                            />
                        )}
                    </View>
                </ViewShot>
            ) : (
                <View style={styles.camera}>
                    <CameraView
                        ref={cameraRef}
                        style={styles.absoluteFill}
                        facing="front"
                    />

                    {selectedBeast && (
                        <Image
                            source={selectedBeast.Image}
                            style={styles.beastOverlay}
                            resizeMode="contain"
                        />
                    )}
                </View>
            )}

            <View style={styles.bottomPanel}>
                <Text style={styles.title}>
                    Take a photo with your creatures!
                </Text>

                {availableBeasts.length > 0 ? (
                    <>
                        <Text style={styles.subtitle}>
                            Choose your companion
                        </Text>

                        {!photoUri && (
                            <ScrollView
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                contentContainerStyle={styles.beastList}
                            >
                                {availableBeasts.map(beast => (
                                    <Pressable
                                        key={beast.id}
                                        style={[
                                            styles.beastCard,
                                            selectedBeastId === beast.id &&
                                                styles.selectedCard,
                                        ]}
                                        onPress={() =>
                                            setSelectedBeastId(beast.id)
                                        }
                                    >
                                        <Image
                                            source={beast.Image}
                                            style={styles.beastThumbnail}
                                            resizeMode="contain"
                                        />

                                        <Text style={styles.beastName}>
                                            {beast.name}
                                        </Text>
                                    </Pressable>
                                ))}
                            </ScrollView>
                        )}

                        {photoUri ? (
                            <>
                                <Pressable
                                    style={styles.takePhotoButton}
                                    onPress={savePhoto}
                                >
                                    <Text style={styles.takePhotoText}>
                                        Save Photo
                                    </Text>
                                </Pressable>

                                <Pressable
                                    style={styles.retakeButton}
                                    onPress={() => setPhotoUri(null)}
                                >
                                    <Text style={styles.takePhotoText}>
                                        Retake
                                    </Text>
                                </Pressable>
                            </>
                        ) : (
                            <Pressable
                                style={styles.takePhotoButton}
                                onPress={takePhoto}
                            >
                                <Text style={styles.takePhotoText}>
                                    Take Photo
                                </Text>
                            </Pressable>
                        )}
                    </>
                ) : (
                    <Text style={styles.subtitle}>
                        Capture a creature first to take photos with it!
                    </Text>
                )}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#171717',
    },
    camera: {
        flex: 1,
    },
    beastOverlay: {
        position: 'absolute',
        width: 210,
        height: 210,
        alignSelf: 'center',
        top: '25%',
    },
    bottomPanel: {
        backgroundColor: '#292929',
        padding: 18,
        paddingBottom: 28,
    },
    title: {
        color: 'white',
        fontSize: 20,
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 8,
    },
    subtitle: {
        color: '#dddddd',
        textAlign: 'center',
        marginBottom: 12,
    },
    beastList: {
        gap: 12,
        paddingVertical: 8,
    },
    beastCard: {
        width: 105,
        alignItems: 'center',
        padding: 8,
        borderRadius: 12,
        backgroundColor: '#444444',
        borderWidth: 2,
        borderColor: 'transparent',
    },
    selectedCard: {
        borderColor: '#A8D5A2',
        backgroundColor: '#536B50',
    },
    beastThumbnail: {
        width: 75,
        height: 75,
    },
    beastName: {
        color: 'white',
        fontSize: 12,
        textAlign: 'center',
    },
    takePhotoButton: {
        backgroundColor: '#A8D5A2',
        padding: 15,
        borderRadius: 12,
        marginTop: 12,
        alignItems: 'center',
    },
    takePhotoText: {
        color: '#202020',
        fontSize: 17,
        fontWeight: 'bold',
    },
    button: {
        backgroundColor: '#A8D5A2',
        padding: 14,
        borderRadius: 10,
        marginTop: 15,
    },
    buttonText: {
        color: '#202020',
        fontWeight: 'bold',
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 25,
        backgroundColor: '#292929',
    },
    permissionText: {
        color: 'white',
        textAlign: 'center',
        fontSize: 16,
    },
    photoPreview: {
        flex: 1,
        overflow: 'hidden',
        backgroundColor: 'black',
    },
    retakeButton: {
        backgroundColor: '#666666',
        padding: 15,
        borderRadius: 12,
        marginTop: 10,
        alignItems: 'center',
    },
    absoluteFill: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
    },
});
