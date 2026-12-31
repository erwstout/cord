import { useEffect, useState } from "react";
import Sheet from "./Sheet";
import { newId } from "./documents";
import { emptySong, exportSong, loadSong, saveSong, validateCollection, type SongBlock, type SongCollection } from "./songs";

export default function Songs() {
  const [song, setSong] = useState(loadSong);

  useEffect(() => {
    saveSong(song);
  }, [song]);

  return (
    <Sheet<SongBlock, SongCollection>
      noun="song"
      gutter
      doc={song}
      onChange={setSong}
      newSection={() => ({ id: newId(), label: "Section", chordIds: [] })}
      validate={validateCollection}
      onExport={() => exportSong(song)}
      onReset={() => setSong(emptySong())}
    />
  );
}
