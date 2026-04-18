import React, { useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { ButtonGroup, Button } from '@rneui/themed';

const Stack = createNativeStackNavigator();

/*
Correct answers for sample questions:
1) The sky is blue. -> True
2) Which one is a fruit? -> Apple
3) Select all prime numbers. -> 2 and 5
*/

const sampleQuestions = [
  {
    prompt: 'The sky is blue.',
    type: 'true-false',
    choices: ['False', 'True'],
    correct: 1,
  },
  {
    prompt: 'Which one is a fruit?',
    type: 'multiple-choice',
    choices: ['Apple', 'Carrot', 'Potato', 'Celery'],
    correct: 0,
  },
  {
    prompt: 'Select all prime numbers.',
    type: 'multiple-answer',
    choices: ['2', '4', '5', '6'],
    correct: [0, 2],
  },
];

function HomeScreen({ navigation }) {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.inner}>
        <Text style={styles.title}>Quiz App</Text>
        <Text style={styles.subtitle}>Tap below to begin the quiz.</Text>

        <Button
          title="Start Quiz"
          onPress={() =>
            navigation.replace('Question', {
              data: sampleQuestions,
              index: 0,
              answers: [],
            })
          }
        />
      </View>
    </SafeAreaView>
  );
}

export function Question({ route, navigation }) {
  const { data, index, answers = [] } = route.params;
  const question = data[index];

  const [selectedIndex, setSelectedIndex] = useState(
    question.type === 'multiple-answer' ? [] : null
  );

  const handleChoicePress = (value) => {
    if (question.type === 'multiple-answer') {
      setSelectedIndex((prev) => {
        if (prev.includes(value)) {
          return prev.filter((item) => item !== value).sort((a, b) => a - b);
        }
        return [...prev, value].sort((a, b) => a - b);
      });
    } else {
      setSelectedIndex(value);
    }
  };

  const isAnswered =
    question.type === 'multiple-answer'
      ? selectedIndex.length > 0
      : selectedIndex !== null;

  const handleNext = () => {
    const updatedAnswers = [...answers];
    updatedAnswers[index] = selectedIndex;

    if (index < data.length - 1) {
      navigation.replace('Question', {
        data,
        index: index + 1,
        answers: updatedAnswers,
      });
    } else {
      navigation.replace('Summary', {
        data,
        answers: updatedAnswers,
      });
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.inner}>
        <Text style={styles.questionCount}>
          Question {index + 1} of {data.length}
        </Text>

        <Text style={styles.prompt}>{question.prompt}</Text>

        <ButtonGroup
          testID="choices"
          buttons={question.choices}
          vertical
          selectedIndexes={
            question.type === 'multiple-answer' ? selectedIndex : undefined
          }
          selectedIndex={
            question.type !== 'multiple-answer' ? selectedIndex : undefined
          }
          onPress={handleChoicePress}
          containerStyle={styles.groupContainer}
        />

        <Button
          testID="next-question"
          title={index === data.length - 1 ? 'Finish Quiz' : 'Next Question'}
          onPress={handleNext}
          disabled={!isAnswered}
        />
      </View>
    </SafeAreaView>
  );
}

export function Summary({ route }) {
  const { data, answers = [] } = route.params;

  const normalize = (value) => {
    if (Array.isArray(value)) {
      return [...value].sort((a, b) => a - b);
    }
    return value;
  };

  const isCorrect = (question, userAnswer) => {
    const correct = normalize(question.correct);
    const chosen = normalize(userAnswer);

    if (Array.isArray(correct) && Array.isArray(chosen)) {
      if (correct.length !== chosen.length) return false;
      return correct.every((value, i) => value === chosen[i]);
    }

    return correct === chosen;
  };

  const total = data.reduce((score, question, i) => {
    return isCorrect(question, answers[i]) ? score + 1 : score;
  }, 0);

  const renderChoiceText = (question, choiceIndex, userAnswer) => {
    const correctAnswer = question.correct;
    const userPicked = Array.isArray(userAnswer)
      ? userAnswer.includes(choiceIndex)
      : userAnswer === choiceIndex;

    const isActuallyCorrect = Array.isArray(correctAnswer)
      ? correctAnswer.includes(choiceIndex)
      : correctAnswer === choiceIndex;

    let textStyle = [styles.choiceText];

    if (isActuallyCorrect) {
      textStyle.push(styles.boldText);
    }

    if (userPicked && !isActuallyCorrect) {
      textStyle.push(styles.strikeText);
    }

    return (
      <Text key={choiceIndex} style={textStyle}>
        • {question.choices[choiceIndex]}
      </Text>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.summaryContainer}>
        <Text style={styles.title}>Summary</Text>
        <Text testID="total" style={styles.total}>
          Total Score: {total} / {data.length}
        </Text>

        {data.map((question, qIndex) => {
          const userAnswer = answers[qIndex];
          const gotItRight = isCorrect(question, userAnswer);

          return (
            <View key={qIndex} style={styles.summaryCard}>
              <Text style={styles.summaryQuestion}>
                {qIndex + 1}. {question.prompt}
              </Text>

              <Text
                style={gotItRight ? styles.correctLabel : styles.incorrectLabel}
              >
                {gotItRight ? 'Correct' : 'Incorrect'}
              </Text>

              <View style={styles.choiceList}>
                {question.choices.map((_, cIndex) =>
                  renderChoiceText(question, cIndex, userAnswer)
                )}
              </View>
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen
          name="Question"
          component={Question}
          options={{ headerLeft: () => null, gestureEnabled: false }}
        />
        <Stack.Screen
          name="Summary"
          component={Summary}
          options={{ headerLeft: () => null, gestureEnabled: false }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  inner: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 12,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 20,
    textAlign: 'center',
  },
  questionCount: {
    fontSize: 16,
    marginBottom: 10,
  },
  prompt: {
    fontSize: 22,
    fontWeight: '600',
    marginBottom: 20,
  },
  groupContainer: {
    marginBottom: 24,
  },
  summaryContainer: {
    padding: 20,
  },
  total: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 20,
    textAlign: 'center',
  },
  summaryCard: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
  },
  summaryQuestion: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  correctLabel: {
    color: 'green',
    fontWeight: '700',
    marginBottom: 8,
  },
  incorrectLabel: {
    color: 'red',
    fontWeight: '700',
    marginBottom: 8,
  },
  choiceList: {
    marginTop: 8,
  },
  choiceText: {
    fontSize: 16,
    marginBottom: 6,
  },
  boldText: {
    fontWeight: '700',
  },
  strikeText: {
    textDecorationLine: 'line-through',
  },
});