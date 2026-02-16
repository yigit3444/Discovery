import React, { useState } from 'react';
import { SafeAreaView, View, Text, TouchableOpacity, FlatList, StyleSheet, ActivityIndicator, TextInput, Alert } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';
import axios from 'axios';

export default function App() {
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(false);
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState(null);
  const [serverUrl, setServerUrl] = useState('http://192.168.1.100:3000'); // replace with your PC LAN IP

  const loadSample = async () => {
    // sample words (these exist in the local dictionary)
    const sampleWords = ["man","water","hand","think","book","apple","school","music"];
    await fetchQuiz(sampleWords);
  };

  const uploadPdfFromDevice = async () => {
    try {
      const res = await DocumentPicker.getDocumentAsync({ type: 'application/pdf' });
      if (res.type !== 'success') return;
      const uri = res.uri;
      const info = await FileSystem.getInfoAsync(uri);
      // read file as binary
      const fileString = await FileSystem.readAsStringAsync(uri, { encoding: FileSystem.EncodingType.Base64 });
      const formData = new FormData();
      formData.append('file', {
        uri,
        name: res.name || 'upload.pdf',
        type: 'application/pdf'
      });
      setLoading(true);
      const r = await fetch(`${serverUrl}/upload`, { method: 'POST', body: formData, headers: { 'Content-Type': 'multipart/form-data' } });
      if (!r.ok) throw new Error('Upload failed: ' + r.status);
      const json = await r.json();
      // fetch quiz using returned words
      const q = await axios.post(`${serverUrl}/quiz`, { words: json.words, count: 100 });
      setQuiz(q.data.quiz || q.data);
      setIndex(0); setScore(0); setSelected(null);
    } catch (e) {
      Alert.alert('Hata', 'Dosya yüklenirken hata: ' + (e.message || e));
    } finally { setLoading(false); }
  };

  const fetchQuiz = async (words) => {
    setLoading(true);
    try {
      const res = await axios.post(`${serverUrl}/quiz`, { words });
      setQuiz(res.data.quiz || res.data);
      setIndex(0);
      setScore(0);
      setSelected(null);
    } catch (e) {
      Alert.alert('Hata', 'Sunucuya bağlanılamadı. Server URL ve cihaz ağ bağlantısını kontrol edin.\n' + (e.message || ''));
    } finally {
      setLoading(false);
    }
  };

  const onSelect = (i) => {
    if (selected !== null) return;
    setSelected(i);
    const item = quiz[index];
    if (i === item.correctIndex) setScore(s => s + 1);
    setTimeout(() => {
      setSelected(null);
      if (index + 1 < quiz.length) setIndex(index + 1);
    }, 700);
  };

  if (loading) return (
    <SafeAreaView style={styles.container}><ActivityIndicator size="large" /></SafeAreaView>
  );

  if (!quiz) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.title}>PDF Quiz (Mobile)</Text>
        <Text style={styles.subtitle}>Sunucu URL (ör: http://192.168.1.100:3000)</Text>
        <TextInput value={serverUrl} onChangeText={setServerUrl} style={styles.input} />
        <TouchableOpacity style={styles.btn} onPress={loadSample}>
          <Text style={styles.btnText}>Örnek Quiz Yükle</Text>
        </TouchableOpacity>
        <View style={{height:12}} />
        <TouchableOpacity style={[styles.btn, {backgroundColor:'#10b981'}]} onPress={uploadPdfFromDevice}>
          <Text style={styles.btnText}>PDF Yükle (Cihazdan)</Text>
        </TouchableOpacity>
        <View style={{height:12}} />
        <Text style={styles.hint}>Not: Gerçek PDF yükleme henüz mobilde etkinleştirilmedi; uygulama sunucuya bağlanıp kelimelerle quiz isteyebilir. İleride PDF upload ve Document Picker ekleyebiliriz.</Text>
      </SafeAreaView>
    );
  }

  const item = quiz[index];
  if (!item) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.title}>Bitti</Text>
        <Text style={styles.subtitle}>Skor: {score} / {quiz.length}</Text>
        <TouchableOpacity style={styles.btn} onPress={() => { setQuiz(null); setIndex(0); setScore(0); }}>
          <Text style={styles.btnText}>Yeniden</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>{index+1} / {quiz.length}</Text>
      <Text style={styles.word}>{item.word}</Text>
      <FlatList
        data={item.options}
        keyExtractor={(_,i) => String(i)}
        numColumns={2}
        renderItem={({item:opt, index:optIndex}) => {
          let cls = styles.opt;
          if (selected !== null) {
            if (optIndex === item.correctIndex) cls = [styles.opt, styles.correct];
            else if (optIndex === selected) cls = [styles.opt, styles.wrong];
            else cls = [styles.opt, styles.disabled];
          }
          return (
            <TouchableOpacity style={cls} onPress={() => onSelect(optIndex)} disabled={selected !== null}>
              <Text>{opt}</Text>
            </TouchableOpacity>
          );
        }}
      />
      <Text style={styles.score}>Skor: {score}</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex:1, padding:18, backgroundColor:'#f6f7fb' },
  title: { fontSize:20, fontWeight:'600', marginBottom:8 },
  subtitle: { color:'#6b7280', marginBottom:8 },
  input: { backgroundColor:'#fff', padding:10, borderRadius:8, marginBottom:10, borderWidth:1, borderColor:'#e5e7eb' },
  btn: { backgroundColor:'#4f46e5', padding:12, borderRadius:8, alignItems:'center' },
  btnText: { color:'#fff', fontWeight:'600' },
  hint: { color:'#6b7280', marginTop:12 },
  word: { fontSize:34, fontWeight:'700', marginVertical:18 },
  opt: { flex:1, backgroundColor:'#fff', padding:12, margin:6, borderRadius:8, borderWidth:1, borderColor:'#e6e7ee', alignItems:'center' },
  correct: { backgroundColor:'rgba(16,185,129,0.12)', borderColor:'rgba(16,185,129,0.4)' },
  wrong: { backgroundColor:'rgba(239,68,68,0.08)', borderColor:'rgba(239,68,68,0.3)' },
  disabled: { opacity:0.6 },
  score: { marginTop:12, color:'#6b7280' }
});
