
import { StyleSheet, Text, View, Pressable, ScrollView, Alert } from 'react-native';
import { usePlayer } from '../Context/PlayerContext';
import { useMissions } from '../Context/MissionsContext';
import { missions } from '../Data/missions';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types';

export default function HomeScreen({onLogout, username, isGuest}: { onLogout?: () => void; username:string; isGuest:boolean;}) {
    const { xp, level } = usePlayer();

    const { progress, activeMissions } = useMissions();

    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

    return (
        <ScrollView style={styles.container}>
            <Text style={styles.title}>Cfyde</Text>

            <View style={styles.profile}>
                <Text style={styles.profileTitle}>{isGuest ? 'Guest Account' : username} </Text>
                <Text>Level {level}</Text>
                <Text>{xp} XP</Text>
            </View>
            <Pressable
                style={styles.logoutButton}
                onPress={() => {
                    if (isGuest) {
                        onLogout?.();
                    } else {
                        Alert.alert(
                            'Exit session',
                            'Are you sure you want to exit?',
                            [
                                { text: 'Cancel', style: 'cancel' },
                                { text: 'Exit', style: 'destructive', onPress: onLogout },
                            ]
                        );
                    }
                }}
            >
                <Text style={styles.logoutButtonText}>
                    {isGuest ? 'Log in / Register' : 'Exit session'}
                </Text>
            </Pressable>
            <View style={styles.missionsSection}>
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Active Missions</Text>
                </View>

                {activeMissions.map(missionId => {
                    const mission = missions.find(item => item.id === missionId);

                    if (!mission) return null;

                    const currentProgress = Math.min(
                        progress[mission.id] || 0,
                        mission.objective
                    );

                    const percentage =
                        (currentProgress / mission.objective) * 100;

                    return (
                        <View key={mission.id} style={styles.missionCard}>
                            <View style={styles.missionHeader}>
                                <Text style={styles.missionTitle}>
                                    {mission.title}
                                </Text>
                            </View>

                            <Text style={styles.description}>
                                {mission.description}
                            </Text>

                            <Text style={styles.progress}>
                                {currentProgress}/{mission.objective}
                            </Text>

                            <View style={styles.progressBackground}>
                                <View
                                    style={[
                                        styles.progressFill,
                                        { width: `${percentage}%` },
                                    ]}
                                />
                            </View>

                            {currentProgress >= mission.objective && (
                                <Text style={styles.completed}>
                                    Mission completed! Claim your reward in missions list.
                                </Text>
                            )}
                        </View>
                    );
                })}

                <Pressable
                    style={styles.missionsButton}
                    onPress={() => navigation.navigate('Missions')}
                >
                    <Text style={styles.missionsButtonText}>
                        View all missions
                    </Text>
                </Pressable>
                                <Pressable
                    style={styles.researchButton}
                    onPress={() => navigation.navigate('CreatureResearch')}
                >
                    <Text style={styles.missionsButtonText}>
                        Creature Research
                    </Text>
                </Pressable>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8E9F2',
        padding: 20,
    },

    title: {
        fontSize: 30,
        fontWeight: 'bold',
        color: '#536B4F',
        marginBottom: 25,
        marginTop: 15,
    },

    profile: {
        backgroundColor: '#FFF9EF',
        padding: 20,
        borderRadius: 20,
        gap: 12,
    },

    profileTitle: {
        fontWeight: 'bold',
        fontSize: 18,
        color: '#536B4F',
    },

    missionsSection: {
        marginTop: 25,
        marginBottom: 25,
    },

    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
    },

    sectionTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#536B4F',
    },

    seeAll: {
        color: '#8060A5',
        fontWeight: 'bold',
    },

    missionCard: {
        backgroundColor: '#FFF9EF',
        padding: 18,
        borderRadius: 18,
        marginBottom: 12,
    },

    missionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },

    missionTitle: {
        fontSize: 17,
        fontWeight: 'bold',
        color: '#536B4F',
        flex: 1,
    },

    reward: {
        fontSize: 13,
        fontWeight: 'bold',
        color: '#8060A5',
        marginLeft: 8,
    },

    description: {
        color: '#777080',
        fontSize: 13,
        marginTop: 8,
        marginBottom: 12,
    },

    progress: {
        fontSize: 13,
        color: '#514866',
        marginBottom: 6,
    },

    progressBackground: {
        height: 8,
        backgroundColor: '#E8E2ED',
        borderRadius: 10,
        overflow: 'hidden',
    },

    progressFill: {
        height: '100%',
        backgroundColor: '#9675B8',
        borderRadius: 10,
    },

    completed: {
        color: '#56866A',
        fontWeight: 'bold',
        fontSize: 12,
        marginTop: 10,
    },

    missionsButton: {
        backgroundColor: '#8060A5',
        padding: 14,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: 5,
    },

    missionsButtonText: {
        color: '#FFFFFF',
        fontWeight: 'bold',
    },
    researchButton: {
        backgroundColor: '#536B4F',
        padding: 14,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: 12,
    },
    logoutButton: {
        backgroundColor: '#E8D8E0',
        padding: 14,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: 15,
    },

    logoutButtonText: {
        color: '#A34460',
        fontWeight: 'bold',
    },
});
