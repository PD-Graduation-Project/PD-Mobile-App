import { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Activity, Hand, MoveUp, RotateCcw } from 'lucide-react-native';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTestsStore } from '@/store/testsStore';

export default function TremorTesting() {
  const [testProgress, setTestProgress] = useState(0);
  const [currentInstruction, setCurrentInstruction] = useState('');
  const [sensorData, setSensorData] = useState<number[]>([]);
  const completeTest = useTestsStore((state) => state.completeTest);

  const instructions = [
    'Hold both hands steady',
    'Extend arms forward',
    'Hold steady for 5 seconds',
    'Rotate right hand clockwise',
    'Rotate left hand counterclockwise',
    'Return to resting position',
  ];

  useEffect(() => {
    let currentIndex = 0;
    setCurrentInstruction(instructions[0]);
    setTestProgress(0); // Initially show 0% while displaying first instruction

    const testInterval = setInterval(() => {
      // Generate random sensor data
      setSensorData(prev => [...prev.slice(-30), Math.random() * 100]);

      // Update progress to reflect that we're completing the current instruction
      const progress = ((currentIndex + 1) / instructions.length) * 100;
      setTestProgress(progress);

      currentIndex++;
      if (currentIndex < instructions.length) {
        setCurrentInstruction(instructions[currentIndex]);
      } else {
        // All instructions completed, ensure progress is 100%
        setTestProgress(100);
        clearInterval(testInterval);
        // Complete the test with mock data
        completeTest('tremor-test', {
          score: 78, // Replace with actual score from analysis
        });
        setTimeout(() => {
          router.replace('/tests/tremor-test/complete');
        }, 500);
      }
    }, 3000);

    return () => clearInterval(testInterval);
  }, [completeTest]);

  const getInstructionIcon = () => {
    if (currentInstruction.includes('steady')) return <Hand size={40} color="#FFFFFF" />;
    if (currentInstruction.includes('forward')) return <MoveUp size={40} color="#FFFFFF" />;
    if (currentInstruction.includes('Rotate')) return <RotateCcw size={40} color="#FFFFFF" />;
    return <Activity size={40} color="#FFFFFF" />;
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerText}>Test in Progress</Text>
        <Text style={styles.headerText}>{Math.round(testProgress)}%</Text>
      </View>
      
      <View style={styles.progressBarContainer}>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${testProgress}%` }]} />
        </View>
      </View>

      <View style={styles.content}>
        {/* Current Instruction */}
        <View style={styles.instructionCard}>
          <View style={styles.instructionIconContainer}>
            {getInstructionIcon()}
          </View>
          <Text style={styles.instructionText}>{currentInstruction}</Text>
        </View>

        {/* Live Sensor Data Visualization */}
        <View style={styles.sensorCard}>
          <Text style={styles.sensorTitle}>Tremor Measurement</Text>
          <View style={styles.waveformContainer}>
            {Array.from({ length: 40 }).map((_, i) => {
              const height = sensorData[i] || Math.random() * 80 + 20;
              return (
                <View
                  key={i}
                  style={[styles.waveformBar, { height: `${height}%` }]}
                />
              );
            })}
          </View>
          <View style={styles.sensorStatus}>
            <View style={styles.sensorDot} />
            <Text style={styles.sensorStatusText}>Sensors Active</Text>
          </View>
        </View>
      </View>

      <View style={styles.footer}>
        <View style={styles.instructionFooter}>
          <Text style={styles.instructionFooterText}>
            Follow the instructions and hold positions as steady as possible
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F97316',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
  },
  headerText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
  },
  progressBarContainer: {
    paddingHorizontal: 24,
    paddingVertical: 4,
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
  },
  progressBar: {
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#FFFFFF',
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingVertical: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  instructionCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    backdropFilter: 'blur(10px)',
    borderRadius: 24,
    padding: 32,
    alignItems: 'center',
    marginBottom: 32,
    width: '100%',
  },
  instructionIconContainer: {
    width: 80,
    height: 80,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  instructionText: {
    fontSize: 20,
    fontWeight: '500',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  sensorCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    backdropFilter: 'blur(10px)',
    borderRadius: 16,
    padding: 16,
    width: '100%',
  },
  sensorTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 12,
  },
  waveformContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    gap: 2,
    height: 96,
    marginBottom: 8,
  },
  waveformBar: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    borderRadius: 2,
    maxHeight: '100%',
  },
  sensorStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  sensorDot: {
    width: 8,
    height: 8,
    backgroundColor: '#4ADE80',
    borderRadius: 4,
  },
  sensorStatusText: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  footer: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  instructionFooter: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    backdropFilter: 'blur(10px)',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
  },
  instructionFooterText: {
    fontSize: 14,
    color: '#FFFFFF',
    textAlign: 'center',
  },
});