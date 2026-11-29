import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { missions } from '../Data/missions';
import { useMissions } from '../Context/MissionsContext';
import { items } from '../Data/items';

export default function MissionsScreen() {
  const { progress, claimedMissions, activeMissions, claimReward } = useMissions(); 

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Missions</Text>
      <Text style={styles.subtitle}>
        Complete missions to earn XP and unlock new challenges.
      </Text>

      {missions.filter(mission => !claimedMissions.includes(mission.id)).map((mission, index) =>  {
        const currentProgress = progress[mission.id] || 0;
        const isUnlocked = activeMissions.includes(mission.id);

        const isCompleted = currentProgress >= mission.objective;

        return (
          <View key={mission.id} style={styles.card}>
            <View style={styles.header}>
              <Text style={styles.missionTitle}>
                {mission.title}
              </Text>

              <Text style={styles.reward}>
                +{mission.reward} XP
              </Text>
            </View>

            <Text style={styles.description}>
              {mission.description}
            </Text>
            {mission.itemRewards && (
              <Text style={styles.itemReward}>
                Items: {mission.itemRewards.map(reward => {
                  const item = items.find(item => item.id === reward.itemId);
                  return `${reward.quantity}x ${item?.name}`;
                }).join(', ')}
              </Text>
            )}
            {!isUnlocked ? (
              <Text style={styles.locked}>Locked</Text>
            ) : (
              <>
                <Text style={styles.progress}>
                  Progress: {Math.min(currentProgress, mission.objective)}
                  /{mission.objective}
                </Text>

                <View style={styles.progressBackground}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width: `${
                          Math.min(
                            100,
                            (currentProgress / mission.objective) * 100
                          )
                        }%`,
                      },
                    ]}
                  />
                </View>

                {isCompleted ? (
                  <Pressable
                    style={styles.claimButton}
                    onPress={() => claimReward(mission.id)}
                  >
                    <Text style={styles.claimText}>
                      Claim reward
                    </Text>
                  </Pressable>
                ) : (
                  <Text style={styles.inProgress}>
                    In progress
                  </Text>
                )}
              </>
            )}
          </View>
        );
      })}
    </ScrollView>
  );
}


const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#EAD8B5',
        padding: 20,
    },
    title: {
        fontSize: 30,
        fontWeight: 'bold',
        color: '#65442D',
        marginTop: 15,
    },
    subtitle: {
        fontSize: 14,
        color: '#8C704F',
        marginTop: 5,
        marginBottom: 20,
    },
    card: {
        backgroundColor: '#F6E8C9',
        borderRadius: 16,
        padding: 18,
        marginBottom: 16,
        borderWidth: 1.5,
        borderColor: '#C6A575',
        borderBottomWidth: 4,
        borderBottomColor: '#B69A6B',
        elevation: 3,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    missionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#425B37',
        flex: 1,
    },
    reward: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#A66B40',
        marginLeft: 8,
    },
    description: {
        fontSize: 14,
        color: '#765A3E',
        marginTop: 8,
        marginBottom: 15,
    },
    progress: {
        fontSize: 13,
        color: '#65442D',
        marginBottom: 7,
    },
    progressBackground: {
        height: 9,
        backgroundColor: '#DCCBA9',
        borderRadius: 10,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        backgroundColor: '#71864F',
        borderRadius: 10,
    },
    claimButton: {
        backgroundColor: '#A66B40',
        padding: 12,
        borderRadius: 10,
        alignItems: 'center',
        marginTop: 15,
        borderWidth: 2,
        borderColor: '#80502F',
        borderBottomWidth: 4,
        borderBottomColor: '#70452B',
    },
    claimText: {
        color: '#FFF0D5',
        fontWeight: 'bold',
        fontSize: 14,
    },
    status: {
        color: '#536B3F',
        fontWeight: 'bold',
        marginTop: 5,
    },
    locked: {
        color: '#987B5B',
        fontWeight: 'bold',
        marginTop: 5,
    },
    inProgress: {
        color: '#A66B40',
        fontWeight: '600',
        marginTop: 12,
    },
    itemReward: {
        fontSize: 13,
        color: '#80502F',
        marginBottom: 12,
        fontWeight: '600',
    },
});

