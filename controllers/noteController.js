import Note from "../models/notes.js";

export const getNotes = async (req, res) => {
  const notes = await Note.find({ user: req.userId }).sort({ createdAt: -1 });
  res.json(notes);
};

export const createNote = async (req, res) => {
  const { title } = req.body;
  if (!title || !title.trim()) {
    return res.status(400).json({ message: "Title is required" });
  }
  const newNote = new Note({ user: req.userId, title: title.trim() });
  await newNote.save();
  res.status(201).json(newNote);
};

export const deleteNote = async (req, res) => {
  const noteId = req.params.id;
  const note = await Note.findOneAndDelete({ _id: noteId, user: req.userId });
  if (!note) {
    return res.status(404).json({ message: "Note not found" });
  }
  res.json({ message: "Note deleted" });
};