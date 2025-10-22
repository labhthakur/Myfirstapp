import { useState } from "react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileDropzone } from "@/components/file-dropzone";
import { FileAudio, Video, Loader2, CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export default function Upload() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [activeTab, setActiveTab] = useState<string>("audio");

  // Audio upload mutation
  const uploadAudioMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("audio", file);
      
      const response = await fetch("/api/transcribe/audio", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Failed to transcribe audio");
      }

      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Transcription Complete",
        description: "Your audio has been transcribed successfully",
      });
      setLocation(`/notes/${data.id}`);
    },
    onError: (error) => {
      toast({
        title: "Transcription Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // YouTube transcription mutation
  const youtubeTranscribeMutation = useMutation({
    mutationFn: async (url: string) => {
      return await apiRequest("POST", "/api/transcribe/youtube", { url });
    },
    onSuccess: (data) => {
      toast({
        title: "Transcription Complete",
        description: "YouTube video has been transcribed successfully",
      });
      setLocation(`/notes/${data.id}`);
    },
    onError: (error) => {
      toast({
        title: "Transcription Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleAudioUpload = () => {
    if (selectedFile) {
      uploadAudioMutation.mutate(selectedFile);
    }
  };

  const handleYoutubeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (youtubeUrl) {
      youtubeTranscribeMutation.mutate(youtubeUrl);
    }
  };

  const isProcessing = uploadAudioMutation.isPending || youtubeTranscribeMutation.isPending;

  return (
    <div className="max-w-3xl space-y-6">
      <div className="space-y-2">
        <h1 className="text-4xl font-bold tracking-tight">New Transcription</h1>
        <p className="text-lg text-muted-foreground">
          Upload audio files or transcribe YouTube videos with AI
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="audio" data-testid="tab-audio">
            <FileAudio className="mr-2 h-4 w-4" />
            Audio File
          </TabsTrigger>
          <TabsTrigger value="youtube" data-testid="tab-youtube">
            <Video className="mr-2 h-4 w-4" />
            YouTube
          </TabsTrigger>
        </TabsList>

        <TabsContent value="audio" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Upload Audio File</CardTitle>
              <CardDescription>
                Transcribe meetings, lectures, interviews, or any audio content
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <FileDropzone
                onFileSelect={setSelectedFile}
                accept="audio/*,video/*"
                maxSize={25}
              />

              {selectedFile && (
                <div className="flex justify-end">
                  <Button
                    onClick={handleAudioUpload}
                    disabled={isProcessing}
                    size="lg"
                    data-testid="button-start-transcription"
                  >
                    {uploadAudioMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Transcribing...
                      </>
                    ) : uploadAudioMutation.isSuccess ? (
                      <>
                        <CheckCircle className="mr-2 h-4 w-4" />
                        Complete
                      </>
                    ) : (
                      <>
                        Start Transcription
                      </>
                    )}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {uploadAudioMutation.isPending && (
            <Card className="border-primary/50 bg-primary/5" data-testid="card-processing-audio">
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                  <div>
                    <p className="font-medium" data-testid="text-processing-audio">Processing your audio...</p>
                    <p className="text-sm text-muted-foreground">
                      This may take a few minutes depending on the file size
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="youtube" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Transcribe YouTube Video</CardTitle>
              <CardDescription>
                Extract transcripts and generate AI summaries from any YouTube video
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleYoutubeSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="youtube-url">YouTube URL</Label>
                  <Input
                    id="youtube-url"
                    type="url"
                    placeholder="https://www.youtube.com/watch?v=..."
                    value={youtubeUrl}
                    onChange={(e) => setYoutubeUrl(e.target.value)}
                    required
                    data-testid="input-youtube-url"
                  />
                  <p className="text-xs text-muted-foreground">
                    Paste the full URL of the YouTube video you want to transcribe
                  </p>
                </div>

                <div className="flex justify-end">
                  <Button
                    type="submit"
                    disabled={!youtubeUrl || isProcessing}
                    size="lg"
                    data-testid="button-transcribe-youtube"
                  >
                    {youtubeTranscribeMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Transcribing...
                      </>
                    ) : youtubeTranscribeMutation.isSuccess ? (
                      <>
                        <CheckCircle className="mr-2 h-4 w-4" />
                        Complete
                      </>
                    ) : (
                      <>
                        Transcribe Video
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {youtubeTranscribeMutation.isPending && (
            <Card className="border-primary/50 bg-primary/5" data-testid="card-processing-youtube">
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                  <div>
                    <p className="font-medium" data-testid="text-processing-youtube">Processing YouTube video...</p>
                    <p className="text-sm text-muted-foreground">
                      Fetching transcript and generating AI summary
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
