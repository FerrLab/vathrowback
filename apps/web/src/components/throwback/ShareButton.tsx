import { useState, useRef } from "react";
import { Share2, Download, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import html2canvas from "html2canvas";
import { ThrowbackData } from "@/types/vatsim";
import { formatDuration } from "@/lib/format";
import { useTranslation } from "@/lib/i18n";
import { THROWBACK_YEAR } from "@/lib/edition";

interface ShareButtonProps {
  data: ThrowbackData;
  currentSlide: number;
}

export function ShareButton({ data, currentSlide }: ShareButtonProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const { t } = useTranslation();

  const totalAtcTime = (data.atc_session_rankings || []).reduce((sum, s) => sum + s.total_duration, 0);
  const totalSessions = (data.atc_session_rankings || []).reduce((sum, s) => sum + s.sessions, 0);
  const totalFlights = (data.flight_aircraft_ranking || []).reduce((sum, a) => sum + a.operations, 0);
  const topPosition = (data.atc_session_rankings || [])[0];
  const topAircraft = (data.flight_aircraft_ranking || [])[0];
  const topRoute = (data.flight_pair_ranking || [])[0];
  const uniqueAirports = new Set([
    ...(data.flight_departure_airport_ranking || []).map((d) => d.icao),
    ...(data.flight_destination_airport_ranking || []).map((a) => a.icao),
  ]).size;
  const uniqueRoutes = (data.flight_pair_ranking || []).length;

  const generateImage = async () => {
    if (!cardRef.current) return;

    setIsGenerating(true);
    try {
      const canvas = await html2canvas(cardRef.current, {
        backgroundColor: "#050a14",
        scale: 2,
        useCORS: true,
        logging: false,
      });
      const imageUrl = canvas.toDataURL("image/png");
      setGeneratedImage(imageUrl);
    } catch (error) {
      console.error("Failed to generate image:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen);
    if (isOpen) {
      setGeneratedImage(null);
      setTimeout(generateImage, 100);
    }
  };

  const downloadImage = () => {
    if (!generatedImage) return;
    const link = document.createElement("a");
    link.download = `vatsim-throwback-${data.cid}.png`;
    link.href = generatedImage;
    link.click();
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2 bg-card/50 border-border/50 hover:bg-card/80">
          <Share2 className="w-4 h-4" />
          {t.share.button}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg bg-background border-border max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-foreground">{t.share.button}</DialogTitle>
        </DialogHeader>

        {/* Hidden 9:16 card for image generation with Instagram story padding */}
        <div style={{ position: "absolute", left: "-9999px" }}>
          <div
            ref={cardRef}
            style={{
              width: "540px",
              height: "960px",
              padding: "60px 40px",
              display: "flex",
              flexDirection: "column",
              fontFamily: "system-ui, -apple-system, sans-serif",
              background: "linear-gradient(180deg, #050a14 0%, #0a1628 50%, #050a14 100%)",
            }}
          >
            {/* Header */}
            <div style={{ textAlign: "center", marginBottom: "20px" }}>
              <div
                style={{
                  width: "70px",
                  height: "70px",
                  margin: "0 auto 12px auto",
                  borderRadius: "50%",
                  background: "linear-gradient(135deg, #00B4FF, #29B473)",
                  boxShadow: "0 0 40px rgba(0, 180, 255, 0.4)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "32px",
                  lineHeight: "70px",
                }}
              >
                🏆
              </div>
              <h1
                style={{
                  fontSize: "24px",
                  fontWeight: "bold",
                  color: "#00B4FF",
                  margin: "0 0 4px 0",
                }}
              >
                {t.summary.title}
              </h1>
              <p style={{ fontSize: "13px", color: "#94A3B8", margin: 0 }}>CID: {data.cid} • {THROWBACK_YEAR}</p>
            </div>

            {/* Main Stats Grid */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginBottom: "16px" }}>
              <div
                style={{
                  background: "rgba(0, 180, 255, 0.08)",
                  border: "1px solid rgba(0, 180, 255, 0.2)",
                  borderRadius: "12px",
                  padding: "14px",
                  textAlign: "center",
                }}
              >
                <div style={{ fontSize: "18px", marginBottom: "6px" }}>📻</div>
                <p style={{ fontSize: "20px", fontWeight: "bold", color: "#00B4FF", margin: "0 0 2px 0" }}>
                  {formatDuration(totalAtcTime)}
                </p>
                <p style={{ fontSize: "11px", color: "#94A3B8", margin: 0 }}>{t.summary.atcHours}</p>
              </div>
              <div
                style={{
                  background: "rgba(41, 180, 115, 0.08)",
                  border: "1px solid rgba(41, 180, 115, 0.2)",
                  borderRadius: "12px",
                  padding: "14px",
                  textAlign: "center",
                }}
              >
                <div style={{ fontSize: "18px", marginBottom: "6px" }}>✈️</div>
                <p style={{ fontSize: "20px", fontWeight: "bold", color: "#29B473", margin: "0 0 2px 0" }}>
                  {totalFlights}
                </p>
                <p style={{ fontSize: "11px", color: "#94A3B8", margin: 0 }}>{t.summary.totalFlights}</p>
              </div>
              <div
                style={{
                  background: "rgba(41, 180, 115, 0.08)",
                  border: "1px solid rgba(41, 180, 115, 0.2)",
                  borderRadius: "12px",
                  padding: "14px",
                  textAlign: "center",
                }}
              >
                <div style={{ fontSize: "18px", marginBottom: "6px" }}>📍</div>
                <p style={{ fontSize: "20px", fontWeight: "bold", color: "#29B473", margin: "0 0 2px 0" }}>
                  {uniqueAirports}
                </p>
                <p style={{ fontSize: "11px", color: "#94A3B8", margin: 0 }}>{t.airports.title}</p>
              </div>
              <div
                style={{
                  background: "rgba(245, 158, 11, 0.08)",
                  border: "1px solid rgba(245, 158, 11, 0.2)",
                  borderRadius: "12px",
                  padding: "14px",
                  textAlign: "center",
                }}
              >
                <div style={{ fontSize: "18px", marginBottom: "6px" }}>🛤️</div>
                <p style={{ fontSize: "20px", fontWeight: "bold", color: "#F59E0B", margin: "0 0 2px 0" }}>
                  {uniqueRoutes}
                </p>
                <p style={{ fontSize: "11px", color: "#94A3B8", margin: 0 }}>{t.routes.title}</p>
              </div>
            </div>

            {/* Top Achievements */}
            <div style={{ marginBottom: "16px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "10px" }}>
                <span style={{ fontSize: "13px" }}>⭐</span>
                <span style={{ fontSize: "13px", fontWeight: "600", color: "#E2E8F0" }}>{t.share.topAchievements}</span>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                {topPosition && (
                  <div
                    style={{
                      background: "rgba(0, 180, 255, 0.08)",
                      border: "1px solid rgba(0, 180, 255, 0.15)",
                      borderRadius: "8px",
                      padding: "10px",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "2px" }}>
                      <span style={{ fontSize: "11px" }}>📻</span>
                      <span style={{ fontSize: "10px", color: "#94A3B8" }}>{t.share.favoritePosition}</span>
                    </div>
                    <p
                      style={{
                        fontFamily: "monospace",
                        fontWeight: "bold",
                        color: "#E2E8F0",
                        margin: "0 0 2px 0",
                        fontSize: "14px",
                      }}
                    >
                      {topPosition.callsign}
                    </p>
                    <p style={{ fontSize: "10px", color: "#00B4FF", margin: 0 }}>
                      {formatDuration(topPosition.total_duration)} • {topPosition.sessions} {t.controller.sessionCount}
                    </p>
                  </div>
                )}

                {topAircraft && (
                  <div
                    style={{
                      background: "rgba(41, 180, 115, 0.08)",
                      border: "1px solid rgba(41, 180, 115, 0.15)",
                      borderRadius: "8px",
                      padding: "10px",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "2px" }}>
                      <span style={{ fontSize: "11px" }}>✈️</span>
                      <span style={{ fontSize: "10px", color: "#94A3B8" }}>{t.share.mostFlownAircraft}</span>
                    </div>
                    <p
                      style={{
                        fontFamily: "monospace",
                        fontWeight: "bold",
                        color: "#E2E8F0",
                        margin: "0 0 2px 0",
                        fontSize: "14px",
                      }}
                    >
                      {topAircraft.icao}
                    </p>
                    <p style={{ fontSize: "10px", color: "#29B473", margin: 0 }}>
                      {topAircraft.operations} {t.summary.flights} • {formatDuration(topAircraft.total_duration)}
                    </p>
                  </div>
                )}

                {topRoute && (
                  <div
                    style={{
                      background: "rgba(245, 158, 11, 0.08)",
                      border: "1px solid rgba(245, 158, 11, 0.15)",
                      borderRadius: "8px",
                      padding: "10px",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "2px" }}>
                      <span style={{ fontSize: "11px" }}>🛤️</span>
                      <span style={{ fontSize: "10px", color: "#94A3B8" }}>{t.share.favoriteRoute}</span>
                    </div>
                    <p
                      style={{
                        fontFamily: "monospace",
                        fontWeight: "bold",
                        color: "#E2E8F0",
                        margin: "0 0 2px 0",
                        fontSize: "14px",
                      }}
                    >
                      {topRoute.departure} → {topRoute.destination}
                    </p>
                    <p style={{ fontSize: "10px", color: "#F59E0B", margin: 0 }}>
                      {topRoute.operations} {t.share.times} • {formatDuration(topRoute.total_duration)}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Secondary stats */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", marginBottom: "16px" }}>
              <div
                style={{
                  background: "rgba(255, 255, 255, 0.02)",
                  border: "1px solid rgba(255, 255, 255, 0.05)",
                  borderRadius: "8px",
                  padding: "10px",
                  textAlign: "center",
                }}
              >
                <p style={{ fontSize: "16px", fontWeight: "bold", color: "#E2E8F0", margin: "0 0 2px 0" }}>
                  {totalSessions}
                </p>
                <p style={{ fontSize: "10px", color: "#94A3B8", margin: 0 }}>{t.summary.atcSessions}</p>
              </div>
              <div
                style={{
                  background: "rgba(255, 255, 255, 0.02)",
                  border: "1px solid rgba(255, 255, 255, 0.05)",
                  borderRadius: "8px",
                  padding: "10px",
                  textAlign: "center",
                }}
              >
                <p style={{ fontSize: "16px", fontWeight: "bold", color: "#E2E8F0", margin: "0 0 2px 0" }}>
                  {(data.atc_session_rankings || []).length}
                </p>
                <p style={{ fontSize: "10px", color: "#94A3B8", margin: 0 }}>{t.controller.positions}</p>
              </div>
            </div>

            {/* Footer */}
            <div style={{ marginTop: "auto", textAlign: "center" }}>
              <p style={{ fontSize: "12px", color: "#94A3B8", margin: "0 0 4px 0" }}>{t.summary.thanks}</p>
              <p style={{ fontSize: "10px", color: "#64748B", margin: 0 }}>vathrowback.ferrlab.com.br</p>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {/* Preview */}
          <div className="rounded-lg overflow-hidden border border-border/50 bg-card/30 flex justify-center">
            {isGenerating ? (
              <div className="h-64 w-36 flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : generatedImage ? (
              <img src={generatedImage} alt="Throwback preview" className="max-h-[400px] w-auto" />
            ) : (
              <div className="h-64 w-36 flex items-center justify-center text-muted-foreground">
                Generating preview...
              </div>
            )}
          </div>

          {/* Download button */}
          <Button onClick={downloadImage} disabled={!generatedImage} className="w-full gap-2">
            <Download className="w-4 h-4" />
            {t.share.download}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
