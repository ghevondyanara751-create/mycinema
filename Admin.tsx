import React, { useState, useEffect } from 'react';
import { collection, addDoc, getDocs, deleteDoc, doc } from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../lib/firebase';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Trash2, Edit, Plus, Upload, Loader2 } from 'lucide-react';

const Admin = () => {
  const [content, setContent] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState({ video: 0, thumb: 0 });
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'movie',
    genres: '',
    duration: ''
  });

  const [files, setFiles] = useState<{ video: File | null, thumb: File | null }>({
    video: null,
    thumb: null
  });

  useEffect(() => {
    fetchContent();
  }, []);

  const fetchContent = async () => {
    const snapshot = await getDocs(collection(db, 'content'));
    setContent(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    setLoading(false);
  };

  const uploadFile = (file: File, path: string, type: 'video' | 'thumb'): Promise<string> => {
    return new Promise((resolve, reject) => {
      const storageRef = ref(storage, `${path}/${Date.now()}_${file.name}`);
      const uploadTask = uploadBytesResumable(storageRef, file);

      uploadTask.on('state_changed', 
        (snapshot) => {
          const p = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          setProgress(prev => ({ ...prev, [type]: p }));
        }, 
        (error) => reject(error), 
        () => {
          getDownloadURL(uploadTask.snapshot.ref).then((downloadURL) => {
            resolve(downloadURL);
          });
        }
      );
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!files.video || !files.thumb) {
      alert("Please select both a video and a thumbnail file.");
      return;
    }

    setUploading(true);
    try {
      const [videoUrl, thumbnailUrl] = await Promise.all([
        uploadFile(files.video, 'videos', 'video'),
        uploadFile(files.thumb, 'thumbnails', 'thumb')
      ]);

      const data = {
        ...formData,
        genres: formData.genres.split(',').map(g => g.trim()),
        videoUrl,
        thumbnailUrl,
        createdAt: new Date().toISOString(),
        views: 0,
        rating: 0
      };

      await addDoc(collection(db, 'content'), data);
      
      setFormData({
        title: '',
        description: '',
        type: 'movie',
        genres: '',
        duration: ''
      });
      setFiles({ video: null, thumb: null });
      setProgress({ video: 0, thumb: 0 });
      fetchContent();
      alert("Content uploaded successfully!");
    } catch (error) {
      console.error("Error uploading content:", error);
      alert("Upload failed. Check console for details.");
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this content?")) {
      await deleteDoc(doc(db, 'content', id));
      fetchContent();
    }
  };

  return (
    <div className="container mx-auto pt-24 px-4">
      <h1 className="text-3xl font-bold mb-8">Admin Dashboard</h1>
      
      <Tabs defaultValue="add" className="w-full">
        <TabsList className="bg-netflix-black border-netflix-black">
          <TabsTrigger value="add">Add Content</TabsTrigger>
          <TabsTrigger value="manage">Manage Library</TabsTrigger>
        </TabsList>

        <TabsContent value="add">
          <Card className="bg-netflix-black border-white/10 text-white">
            <CardHeader>
              <CardTitle>Upload New Movie or Series</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <Input 
                      placeholder="Title" 
                      value={formData.title} 
                      onChange={e => setFormData({...formData, title: e.target.value})}
                      className="bg-black/40 border-white/20"
                      required
                    />
                    <select 
                      value={formData.type} 
                      onChange={e => setFormData({...formData, type: e.target.value})}
                      className="flex h-10 w-full rounded-md border border-white/20 bg-black/40 px-3 py-2 text-sm"
                    >
                      <option value="movie">Movie</option>
                      <option value="series">Series</option>
                    </select>
                    <Input 
                      placeholder="Genres (comma separated)" 
                      value={formData.genres} 
                      onChange={e => setFormData({...formData, genres: e.target.value})}
                      className="bg-black/40 border-white/20"
                    />
                    <Input 
                      placeholder="Duration (e.g. 2h 15m)" 
                      value={formData.duration} 
                      onChange={e => setFormData({...formData, duration: e.target.value})}
                      className="bg-black/40 border-white/20"
                    />
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-400">Video File</label>
                      <Input 
                        type="file" 
                        accept="video/*"
                        onChange={e => setFiles({...files, video: e.target.files?.[0] || null})}
                        className="bg-black/40 border-white/20"
                        required
                      />
                      {progress.video > 0 && (
                        <div className="w-full bg-gray-700 h-1 rounded-full overflow-hidden">
                          <div className="bg-netflix-red h-full transition-all" style={{ width: `${progress.video}%` }} />
                        </div>
                      )}
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-400">Thumbnail Image</label>
                      <Input 
                        type="file" 
                        accept="image/*"
                        onChange={e => setFiles({...files, thumb: e.target.files?.[0] || null})}
                        className="bg-black/40 border-white/20"
                        required
                      />
                      {progress.thumb > 0 && (
                        <div className="w-full bg-gray-700 h-1 rounded-full overflow-hidden">
                          <div className="bg-netflix-red h-full transition-all" style={{ width: `${progress.thumb}%` }} />
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <textarea 
                  placeholder="Description" 
                  value={formData.description} 
                  onChange={e => setFormData({...formData, description: e.target.value})}
                  className="w-full h-32 rounded-md border border-white/20 bg-black/40 px-3 py-2 text-sm"
                  required
                />

                <Button type="submit" disabled={uploading} className="bg-netflix-red hover:bg-red-700 w-full">
                  {uploading ? (
                    <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Uploading...</>
                  ) : (
                    <><Upload className="mr-2 h-4 w-4" /> Start Upload</>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="manage">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {content.map(item => (
              <Card key={item.id} className="bg-netflix-black border-white/10 text-white overflow-hidden">
                <img src={item.thumbnailUrl} alt={item.title} className="aspect-video object-cover w-full" referrerPolicy="no-referrer" />
                <CardContent className="p-4">
                  <h3 className="font-bold text-lg">{item.title}</h3>
                  <p className="text-sm text-gray-400 mb-4">{item.type} • {item.genres?.join(', ')}</p>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="flex-1 border-white/20 hover:bg-white/10">
                      <Edit className="mr-2 h-4 w-4" /> Edit
                    </Button>
                    <Button 
                      variant="destructive" 
                      size="sm" 
                      className="flex-1"
                      onClick={() => handleDelete(item.id)}
                    >
                      <Trash2 className="mr-2 h-4 w-4" /> Delete
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Admin;
