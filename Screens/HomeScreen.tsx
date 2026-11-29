import { StyleSheet, Text, View, Pressable, ScrollView, Alert, ImageBackground } from 'react-native';
import { usePlayer } from '../Context/PlayerContext';
import { useMissions } from '../Context/MissionsContext';
import { missions } from '../Data/missions';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types';

export default function HomeScreen({ onLogout, username, isGuest,}: { onLogout?: () => void; username: string; isGuest: boolean;}) {
    const { xp, level } = usePlayer();
    const { progress, activeMissions } = useMissions();

    const navigation =
        useNavigation<NativeStackNavigationProp<RootStackParamList>>();

    const handleLogout = () => {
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
    };

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
        >
            <View style={styles.header}>                
                <View style={styles.headerDecoration}>
                    <View style={styles.decorationLine} />
                    <Text style={styles.decorationText}>✦✦✦</Text>
                    <View style={styles.decorationLine} />
                </View>
            </View>
            <View style={styles.profileCard}>
                <View style={styles.profileTop}>
                    <View style={styles.profileInfo}>
                        <Text style={styles.smallLabel}>EXPLORER</Text>
                        <Text style={styles.profileName}>
                            {isGuest ? 'Guest Account' : username}
                        </Text>
                    </View>

                    <View style={styles.levelBadge}>
                        <Text style={styles.levelLabel}>LEVEL</Text>
                        <Text style={styles.levelNumber}>{level}</Text>
                    </View>
                </View>

                <View style={styles.profileDivider} />

                <View style={styles.xpRow}>
                    <Text style={styles.xpLabel}>Experience points</Text>
                    <Text style={styles.xpValue}>{xp} XP</Text>
                </View>

                <Pressable
                    style={styles.logoutButton}
                    onPress={handleLogout}
                >
                    <Text style={styles.logoutButtonText}>
                        {isGuest ? 'Log in / Register' : 'Exit session'}
                    </Text>
                </Pressable>
            </View>

            <View style={styles.missionsSection}>
                <View style={styles.sectionHeader}>
                    <View>
                        <Text style={styles.sectionTitle}>Field missions</Text>
                    </View>

                    <View style={styles.missionCount}>
                        <Text style={styles.missionCountText}>
                            {activeMissions.length}
                        </Text>
                    </View>
                </View>

                {activeMissions.length === 0 ? (
                    <View style={styles.emptyCard}>
                        <Text style={styles.emptyTitle}>No active missions</Text>
                    </View>
                ) : (
                    activeMissions.map(missionId => {
                        const mission = missions.find(
                            item => item.id === missionId
                        );

                        if (!mission) return null;

                        const currentProgress = Math.min(
                            progress[mission.id] || 0,
                            mission.objective
                        );

                        const percentage =
                            (currentProgress / mission.objective) * 100;

                        return (
                            <View key={mission.id} style={styles.missionCard}>
                                <View style={styles.missionTop}>
                                    <View style={styles.missionNumber}>
                                        <Text style={styles.missionNumberText}>
                                            ✦
                                        </Text>
                                    </View>

                                    <View style={styles.missionTitleContainer}>
                                        <Text style={styles.missionTitle}>
                                            {mission.title}
                                        </Text>
                                        <Text style={styles.missionDescription}>
                                            {mission.description}
                                        </Text>
                                    </View>
                                </View>

                                <View style={styles.progressInfo}>
                                    <Text style={styles.progressLabel}>
                                        PROGRESS
                                    </Text>
                                    <Text style={styles.progressValue}>
                                        {currentProgress}/{mission.objective}
                                    </Text>
                                </View>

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
                                        Mission completed! Claim your reward
                                        in the missions list.
                                    </Text>
                                )}
                            </View>
                        );
                    })
                )}

                <Pressable
                    style={styles.primaryButton}
                    onPress={() => navigation.navigate('Missions')}
                >
                    <Text style={styles.primaryButtonText}>
                        VIEW ALL MISSIONS
                    </Text>
                    <Text style={styles.buttonArrow}>→</Text>
                </Pressable>

                <Pressable
                    style={styles.secondaryButton}
                    onPress={() => navigation.navigate('CreatureResearch')}
                >
                    <Text style={styles.secondaryButtonText}>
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
        backgroundColor: '#EAD8B5',
    },
    content: {
        padding: 18,
        paddingBottom: 35,
    },

    // HEADER
    header: {
        alignItems: 'center',
        paddingTop: 12,
        paddingBottom: 22,
    },
    headerDecoration: {
        flexDirection: 'row',
        alignItems: 'center',
        width: '60%',
        marginTop: 10,
        gap: 12,
    },
    decorationLine: {
        flex: 1,
        height: 2,
        backgroundColor: '#A77B4E',
    },
    decorationText: {
        color: '#8C6039',
        fontSize: 20,
    },

    // PROFILE - WOODEN PANEL
    profileCard: {
        backgroundColor: '#B77B4B',
        padding: 20,
        borderRadius: 22,
        borderWidth: 3,
        borderColor: '#80502F',
        borderBottomWidth: 6,
        borderBottomColor: '#70452B',
        elevation: 5,
    },
    profileTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    profileInfo: {
        flex: 1,
        paddingRight: 10,
    },
    smallLabel: {
        fontSize: 11,
        letterSpacing: 2,
        fontWeight: 'bold',
        color: '#F2DDB9',
        marginBottom: 6,
    },
    profileName: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#FFF1D6',
    },
    levelBadge: {
        width: 68,
        height: 68,
        borderRadius: 22,
        backgroundColor: '#E9D3A7',
        borderWidth: 3,
        borderColor: '#80502F',
        alignItems: 'center',
        justifyContent: 'center',
    },
    levelLabel: {
        fontSize: 9,
        letterSpacing: 1,
        fontWeight: 'bold',
        color: '#80502F',
    },
    levelNumber: {
        fontSize: 26,
        fontWeight: 'bold',
        color: '#70452B',
    },
    profileDivider: {
        height: 2,
        backgroundColor: '#D5A16D',
        marginVertical: 16,
    },
    xpRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    xpLabel: {
        fontSize: 13,
        color: '#FFF0D5',
    },
    xpValue: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#FFF0D5',
    },
    logoutButton: {
        alignSelf: 'flex-start',
        marginTop: 17,
        paddingVertical: 9,
        paddingHorizontal: 15,
        backgroundColor: '#80502F',
        borderRadius: 12,
        borderBottomWidth: 3,
        borderBottomColor: '#603A24',
    },
    logoutButtonText: {
        color: '#FFF0D5',
        fontSize: 12,
        fontWeight: 'bold',
    },

    // MISSIONS
    missionsSection: {
        marginTop: 28,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
        paddingHorizontal: 4,
    },
    sectionTitle: {
        fontSize: 25,
        fontWeight: 'bold',
        color: '#65442D',
    },
    missionCount: {
        width: 38,
        height: 38,
        borderRadius: 14,
        backgroundColor: '#A66B40',
        borderWidth: 2,
        borderColor: '#80502F',
        alignItems: 'center',
        justifyContent: 'center',
    },
    missionCountText: {
        color: '#FFF0D5',
        fontWeight: 'bold',
        fontSize: 15,
    },
    missionCard: {
        backgroundColor: '#F6E8C9',
        padding: 17,
        borderRadius: 18,
        borderWidth: 2,
        borderColor: '#C6A575',
        borderBottomWidth: 4,
        borderBottomColor: '#A98556',
        marginBottom: 14,
        elevation: 2,
    },
    missionTop: {
        flexDirection: 'row',
        alignItems: 'flex-start',
    },
    missionNumber: {
        width: 38,
        height: 38,
        borderRadius: 14,
        backgroundColor: '#DCC59B',
        borderWidth: 1,
        borderColor: '#B69769',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    missionNumberText: {
        color: '#80502F',
        fontSize: 19,
    },
    missionTitleContainer: {
        flex: 1,
    },
    missionTitle: {
        fontSize: 17,
        fontWeight: 'bold',
        color: '#425B37',
    },
    missionDescription: {
        fontSize: 12,
        color: '#765A3E',
        marginTop: 5,
        lineHeight: 18,
    },
    progressInfo: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 17,
        marginBottom: 7,
    },
    progressLabel: {
        fontSize: 10,
        letterSpacing: 1.5,
        fontWeight: 'bold',
        color: '#98734B',
    },
    progressValue: {
        fontSize: 13,
        fontWeight: 'bold',
        color: '#425B37',
    },
    progressBackground: {
        height: 11,
        backgroundColor: '#DCCBA9',
        borderRadius: 8,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: '#B99C70',
    },
    progressFill: {
        height: '100%',
        backgroundColor: '#71864F',
        borderRadius: 8,
    },
    completed: {
        color: '#536D3D',
        fontWeight: 'bold',
        fontSize: 11,
        marginTop: 10,
    },
    emptyCard: {
        backgroundColor: '#F6E8C9',
        padding: 20,
        borderRadius: 18,
        borderWidth: 2,
        borderColor: '#C6A575',
        borderBottomWidth: 4,
        borderBottomColor: '#A98556',
    },
    emptyTitle: {
        fontSize: 17,
        fontWeight: 'bold',
        color: '#425B37',
    },

    // BUTTONS
    primaryButton: {
        backgroundColor: '#A66B40',
        paddingVertical: 17,
        paddingHorizontal: 18,
        borderRadius: 17,
        marginTop: 9,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#80502F',
        borderBottomWidth: 5,
        borderBottomColor: '#70452B',
        elevation: 3,
    },
    primaryButtonText: {
        color: '#FFF0D5',
        fontSize: 13,
        fontWeight: 'bold',
        letterSpacing: 1,
    },
    buttonArrow: {
        color: '#FFF0D5',
        fontSize: 19,
        marginLeft: 10,
    },
    secondaryButton: {
        paddingVertical: 15,
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#A68B60',
        borderRadius: 17,
        marginTop: 12,
        backgroundColor: '#E7D7B5',
        borderBottomWidth: 4,
        borderBottomColor: '#B69A6B',
    },
    secondaryButtonText: {
        color: '#536B3F',
        fontSize: 13,
        fontWeight: 'bold',
        letterSpacing: 0.5,
    },
});
