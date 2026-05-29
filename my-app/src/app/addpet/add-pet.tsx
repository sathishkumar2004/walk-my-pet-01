import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    ScrollView,
    Alert,
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import api from '../../config/api';

const PET_TYPES = ['Dog', 'Cat', 'Bird', 'Rabbit', 'Other'];

export default function AddPetScreen() {
    const router = useRouter();
    const [name, setName] = useState('');
    const [type, setType] = useState('Dog');
    const [breed, setBreed] = useState('');
    const [age, setAge] = useState('');
    const [weight, setWeight] = useState('');
    const [notes, setNotes] = useState('');
    const [saving, setSaving] = useState(false);

    const handleSave = async () => {
        if (!name.trim()) {
            Alert.alert('Error', 'Pet name is required');
            return;
        }

        try {
            setSaving(true);
            const response = await api.post('/pets', {
                name: name.trim(),
                type,
                breed: breed.trim(),
                age: age.trim(),
                weight: weight.trim(),
                notes: notes.trim()
            });

            if (response.data?.success) {
                Alert.alert('Success', 'Pet added successfully!', [
                    { text: 'OK', onPress: () => router.back() }
                ]);
            } else {
                Alert.alert('Error', response.data?.message || 'Failed to add pet');
            }
        } catch (error: any) {
            console.error('Error adding pet:', error.message);
            Alert.alert('Error', 'Could not save pet. Ensure server is running.');
        } finally {
            setSaving(false);
        }
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={24} color="#0F172A" />
                </TouchableOpacity>
                <Text style={styles.title}>Add New Pet</Text>
                <View style={{ width: 40 }} />
            </View>

            <KeyboardAvoidingView 
                style={{ flex: 1 }} 
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
                    {/* Name */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Pet Name *</Text>
                        <TextInput
                            style={styles.input}
                            value={name}
                            onChangeText={setName}
                            placeholder="e.g. Max"
                            placeholderTextColor="#9CA3AF"
                        />
                    </View>

                    {/* Type Selector */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Pet Type *</Text>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.typeScroll}>
                            {PET_TYPES.map(t => (
                                <TouchableOpacity
                                    key={t}
                                    style={[styles.typePill, type === t && styles.typePillActive]}
                                    onPress={() => setType(t)}
                                >
                                    <Text style={[styles.typeText, type === t && styles.typeTextActive]}>
                                        {t}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </View>

                    {/* Breed */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Breed</Text>
                        <TextInput
                            style={styles.input}
                            value={breed}
                            onChangeText={setBreed}
                            placeholder="e.g. Golden Retriever"
                            placeholderTextColor="#9CA3AF"
                        />
                    </View>

                    {/* Age & Weight Row */}
                    <View style={styles.row}>
                        <View style={[styles.inputGroup, { flex: 1, marginRight: 10 }]}>
                            <Text style={styles.label}>Age</Text>
                            <TextInput
                                style={styles.input}
                                value={age}
                                onChangeText={setAge}
                                placeholder="e.g. 2 years"
                                placeholderTextColor="#9CA3AF"
                            />
                        </View>
                        <View style={[styles.inputGroup, { flex: 1, marginLeft: 10 }]}>
                            <Text style={styles.label}>Weight (kg)</Text>
                            <TextInput
                                style={styles.input}
                                value={weight}
                                onChangeText={setWeight}
                                placeholder="e.g. 15"
                                keyboardType="numeric"
                                placeholderTextColor="#9CA3AF"
                            />
                        </View>
                    </View>

                    {/* Notes */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Special Notes / Medical</Text>
                        <TextInput
                            style={[styles.input, styles.textArea]}
                            value={notes}
                            onChangeText={setNotes}
                            placeholder="Allergies, preferences, etc."
                            multiline
                            numberOfLines={3}
                            placeholderTextColor="#9CA3AF"
                        />
                    </View>

                    <TouchableOpacity 
                        style={[styles.saveBtn, (!name.trim() || saving) && styles.saveBtnDisabled]}
                        onPress={handleSave}
                        disabled={!name.trim() || saving}
                    >
                        {saving ? (
                            <ActivityIndicator color="#FFF" />
                        ) : (
                            <Text style={styles.saveBtnText}>Save Pet</Text>
                        )}
                    </TouchableOpacity>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F8FAFC' },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 15,
        backgroundColor: '#FFFFFF',
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9'
    },
    backBtn: { padding: 5 },
    title: { fontSize: 18, fontWeight: '700', color: '#0F172A' },
    scroll: { flex: 1 },
    scrollContent: { padding: 20 },
    
    inputGroup: { marginBottom: 20 },
    label: { fontSize: 14, fontWeight: '600', color: '#334155', marginBottom: 8 },
    input: {
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 14,
        fontSize: 16,
        color: '#0F172A'
    },
    textArea: { height: 100, textAlignVertical: 'top' },
    
    typeScroll: { flexDirection: 'row' },
    typePill: {
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 20,
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        marginRight: 10
    },
    typePillActive: {
        backgroundColor: '#2563EB',
        borderColor: '#2563EB'
    },
    typeText: { fontSize: 14, fontWeight: '600', color: '#64748B' },
    typeTextActive: { color: '#FFFFFF' },
    
    row: { flexDirection: 'row', justifyContent: 'space-between' },
    
    saveBtn: {
        backgroundColor: '#2563EB',
        height: 56,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 10,
        marginBottom: 30
    },
    saveBtnDisabled: { backgroundColor: '#94A3B8' },
    saveBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' }
});
