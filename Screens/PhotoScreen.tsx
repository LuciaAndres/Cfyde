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
        backgroundColor: '#EAD8B5',
    },
    camera: {
        flex: 1,
    },
    beastOverlay: {
        position: 'absolute',
        width: 210,
        height: 210,
        top: '25%',
        alignSelf: 'center',
    },
    bottomPanel: {
        backgroundColor: '#F6E8C9',
        padding: 18,
        paddingBottom: 28,
        borderTopWidth: 3,
        borderTopColor: '#C6A575',
    },
    title: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#65442D',
        textAlign: 'center',
        marginBottom: 5,
    },
    subtitle: {
        fontSize: 13,
        color: '#8C704F',
        textAlign: 'center',
        marginBottom: 15,
    },
    beastList: {
        paddingVertical: 8,
    },
    beastCard: {
        backgroundColor: '#EAD8B5',
        borderWidth: 2,
        borderColor: '#C6A575',
        borderRadius: 14,
        padding: 8,
        marginRight: 10,
        alignItems: 'center',
        width: 90,
    },
    selectedCard: {
        backgroundColor: '#D5DDBB',
        borderColor: '#536B3F',
        borderWidth: 3,
    },
    beastThumbnail: {
        width: 55,
        height: 55,
        resizeMode: 'contain',
    },
    beastName: {
        color: '#65442D',
        fontSize: 11,
        fontWeight: 'bold',
        textAlign: 'center',
        marginTop: 5,
    },
    takePhotoButton: {
        backgroundColor: '#A66B40',
        paddingVertical: 16,
        borderRadius: 15,
        alignItems: 'center',
        marginTop: 12,
        borderWidth: 2,
        borderColor: '#80502F',
        borderBottomWidth: 5,
        borderBottomColor: '#70452B',
        elevation: 3,
    },
    takePhotoText: {
        color: '#FFF0D5',
        fontSize: 15,
        fontWeight: 'bold',
        letterSpacing: 0.5,
    },
    button: {
        backgroundColor: '#71864F',
        paddingVertical: 14,
        paddingHorizontal: 20,
        borderRadius: 14,
        alignItems: 'center',
        marginTop: 10,
        borderWidth: 2,
        borderColor: '#536B3F',
        borderBottomWidth: 4,
        borderBottomColor: '#425B37',
    },
    buttonText: {
        color: '#FFF0D5',
        fontSize: 14,
        fontWeight: 'bold',
    },
    center: {
        flex: 1,
        backgroundColor: '#EAD8B5',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    permissionText: {
        color: '#65442D',
        fontSize: 16,
        textAlign: 'center',
        marginBottom: 18,
    },
    photoPreview: {
        flex: 1,
        backgroundColor: '#EAD8B5',
    },
    retakeButton: {
        backgroundColor: '#A66B40',
        paddingVertical: 14,
        paddingHorizontal: 20,
        borderRadius: 14,
        alignItems: 'center',
        margin: 15,
        borderWidth: 2,
        borderColor: '#80502F',
        borderBottomWidth: 4,
        borderBottomColor: '#70452B',
    },
    absoluteFill: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
    },
});

