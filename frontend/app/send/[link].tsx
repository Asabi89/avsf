import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import axios from 'axios';

const API_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

export default function SendMessageScreen() {
  const { link } = useLocalSearchParams();
  const router = useRouter();
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!message.trim()) {
      Alert.alert('Erreur', 'Veuillez entrer un message');
      return;
    }

    if (message.length > 300) {
      Alert.alert('Erreur', 'Le message est trop long (max 300 caractères)');
      return;
    }

    setLoading(true);
    try {
      await axios.post(`${API_URL}/api/messages/send`, {
        content: message,
        recipient_link: link,
      });
      
      Alert.alert(
        'Message envoyé ! 🎉',
        'Votre message anonyme a été envoyé avec succès.',
        [
          {
            text: 'OK',
            onPress: () => {
              setMessage('');
            },
          },
        ]
      );
    } catch (error: any) {
      const errorMessage = error.response?.data?.detail || 'Erreur lors de l\'envoi du message';
      Alert.alert('Erreur', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient
      colors={['#F72585', '#E63990', '#FF7A18']}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={styles.container}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <View style={styles.content}>
          <View style={styles.header}>
            <Ionicons name="chatbubble-ellipses" size={64} color="#FFFFFF" />
            <Text style={styles.title}>Message Anonyme</Text>
            <Text style={styles.subtitle}>
              Envoyez un message anonyme à cette personne
            </Text>
          </View>

          <View style={styles.formContainer}>
            <View style={styles.inputWrapper}>
              <TextInput
                style={styles.textArea}
                placeholder="Écrivez votre message anonyme..."
                placeholderTextColor="rgba(26,26,26,0.5)"
                value={message}
                onChangeText={setMessage}
                multiline
                maxLength={300}
                numberOfLines={6}
              />
              <Text style={styles.charCount}>{message.length}/300</Text>
            </View>

            <TouchableOpacity
              style={styles.sendButton}
              onPress={handleSend}
              disabled={loading || !message.trim()}
            >
              <Ionicons name="send" size={20} color="#F72585" />
              <Text style={styles.sendButtonText}>
                {loading ? 'Envoi...' : 'Envoyer'}
              </Text>
            </TouchableOpacity>

            <View style={styles.infoBox}>
              <Ionicons name="information-circle-outline" size={20} color="rgba(255,255,255,0.8)" />
              <Text style={styles.infoText}>
                Votre message restera 100% anonyme. Soyez respectueux !
              </Text>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingTop: 80,
    paddingHorizontal: 24,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 16,
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 8,
    textAlign: 'center',
  },
  formContainer: {
    width: '100%',
  },
  inputWrapper: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  textArea: {
    fontSize: 16,
    color: '#1A1A1A',
    minHeight: 120,
    textAlignVertical: 'top',
  },
  charCount: {
    fontSize: 12,
    color: '#888888',
    textAlign: 'right',
    marginTop: 8,
  },
  sendButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    height: 56,
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  sendButtonText: {
    color: '#F72585',
    fontSize: 18,
    fontWeight: 'bold',
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 24,
    padding: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 12,
    gap: 12,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: 'rgba(255,255,255,0.9)',
    lineHeight: 20,
  },
});
