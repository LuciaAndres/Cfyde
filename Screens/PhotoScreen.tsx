import React, { useEffect, useRef, useState } from 'react';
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

    const [photos, setPhotos] = useState<MediaLibrary.Asset[]>([]);
    const [galleryPermission, setGalleryPermission] = useState(false);

    const [activeTab, setActiveTab] = useState<'camera' | 'gallery'>('camera');

    useEffect(() => {
        loadPhotos();
    }, []);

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
                Alert.alert('Permission required', 'Allow access to save pictures.');
                return;
            }

            const uri = await photoViewRef.current?.capture();

            if (!uri) return;

            await MediaLibrary.saveToLibraryAsync(uri);

            Alert.alert('Photo saved!', 'Your photo has been saved.');

            await loadPhotos();

            setPhotoUri(null);

        } catch (error) {
            console.log('Error saving photo:', error);
            Alert.alert('Error', 'Could not save the photo.');
        }
    };

    const loadPhotos = async () => {
        try {
            let permission = await MediaLibrary.getPermissionsAsync(
                false,
                ['photo']
            );

            if (!permission.granted) {
                permission = await MediaLibrary.requestPermissionsAsync(
                    false,
                    ['photo']
                );
            }

            console.log('Gallery permission:', permission);

            if (!permission.granted) {
                setGalleryPermission(false);
                return;
            }

            setGalleryPermission(true);

            const result = await MediaLibrary.getAssetsAsync({
                mediaType: MediaLibrary.MediaType.photo,
                first: 100,
                sortBy: [MediaLibrary.SortBy.creationTime],
            });

            console.log('Photos found:', result.totalCount);
            console.log('Photo assets:', result.assets);

            setPhotos(result.assets);

        } catch (error) {
            console.log('Error loading photos:', error);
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
            <View style={styles.tabContainer}>
                <Pressable
                    style={[
                        styles.tabButton,
                        activeTab === 'camera' && styles.activeTab,
                    ]}
                    onPress={() => setActiveTab('camera')}
                >
                    <Text style={styles.tabText}>Camera</Text>
                </Pressable>

                <Pressable
                    style={[
                        styles.tabButton,
                        activeTab === 'gallery' && styles.activeTab,
                    ]}
                    onPress={() => {
                        setActiveTab('gallery');
                        loadPhotos();
                    }}
                >
                    <Text style={styles.tabText}>Gallery</Text>
                </Pressable>
            </View>

            {activeTab === 'camera' ? (
                <>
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
                </>
            ) : (
                <ScrollView
                    style={{ flex: 1 }}
                    contentContainerStyle={styles.galleryContainer}
                >
                    {photos.length > 0 ? (
                        <View style={styles.galleryGrid}>
                            {photos.map(photo => (
                                <Image
                                    key={photo.id}
                                    source={{ uri: photo.uri }}
                                    style={styles.galleryImage}
                                    resizeMode="cover"
                                />
                            ))}
                        </View>
                    ) : (
                        <Text style={styles.subtitle}>
                            No photos yet. Take your first photo!
                        </Text>
                    )}
                </ScrollView>
            )}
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
    tabContainer: {
        flexDirection: 'row',
        backgroundColor: '#292929',
    },

    tabButton: {
        flex: 1,
        padding: 15,
        alignItems: 'center',
    },

    activeTab: {
        backgroundColor: '#536B50',
        borderBottomWidth: 3,
        borderBottomColor: '#A8D5A2',
    },

    tabText: {
        color: 'white',
        fontSize: 16,
        fontWeight: 'bold',
    },

    galleryContainer: {
        padding: 8,
    },

    galleryGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },

    galleryImage: {
        width: '49%',
        aspectRatio: 1,
        marginBottom: 8,
        borderRadius: 10,
    },
    absoluteFill: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
    },
});
