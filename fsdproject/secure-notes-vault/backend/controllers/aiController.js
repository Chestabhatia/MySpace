import AIService from "../services/aiService.js";
import Note from "../models/Note.js";
import { encryptContent } from "../utils/encrypt.js";

// Process AI command
export const processAICommand = async (req, res) => {
  try {
    const { command } = req.body;
    const userId = req.user._id;

    if (!command || !command.trim()) {
      return res.status(400).json({ message: "Please provide a command" });
    }

    // Get user's notes for context
    const userNotes = await Note.find({ user: userId, isDeleted: false })
      .select('title category tags isFavorite isArchived')
      .limit(50);

    // Process the command
    const aiResponse = await AIService.processCommand(command, userNotes);

    // Execute the action
    let result = null;

    switch (aiResponse.action) {
      case 'create':
        if (aiResponse.data.title && aiResponse.data.content) {
          const noteData = {
            user: userId,
            title: aiResponse.data.title,
            content: aiResponse.data.content,
            category: aiResponse.data.category || 'General',
            tags: aiResponse.data.tags || [],
            color: '#ffffff',
            isEncrypted: aiResponse.data.isEncrypted || false
          };

          if (noteData.isEncrypted) {
            noteData.content = encryptContent(noteData.content, process.env.JWT_SECRET);
          }

          const newNote = new Note(noteData);
          await newNote.save();
          result = { note: newNote, created: true };
          aiResponse.message = `✅ Created note: "${noteData.title}"`;
        }
        break;

      case 'search':
        const searchQuery = aiResponse.data.searchQuery || '';
        const searchRegex = new RegExp(searchQuery, 'i');
        const matchingNotes = await Note.find({
          user: userId,
          isDeleted: false,
          $or: [
            { title: searchRegex },
            { content: searchRegex },
            { category: searchRegex },
            { tags: { $in: [searchRegex] } }
          ]
        }).limit(10);

        result = { notes: matchingNotes };
        aiResponse.message = `Found ${matchingNotes.length} note(s) matching "${searchQuery}"`;
        break;

      case 'edit':
        // Find note to edit
        const editQuery = aiResponse.data.title 
          ? { user: userId, title: new RegExp(aiResponse.data.title, 'i'), isDeleted: false }
          : { user: userId, isDeleted: false };
        
        const noteToEdit = await Note.findOne(editQuery);
        if (noteToEdit) {
          if (aiResponse.data.content) {
            noteToEdit.content = noteToEdit.isEncrypted
              ? encryptContent(aiResponse.data.content, process.env.JWT_SECRET)
              : aiResponse.data.content;
          }
          if (aiResponse.data.category) noteToEdit.category = aiResponse.data.category;
          if (aiResponse.data.tags.length > 0) noteToEdit.tags = aiResponse.data.tags;
          await noteToEdit.save();
          result = { note: noteToEdit, updated: true };
          aiResponse.message = `✅ Updated note: "${noteToEdit.title}"`;
        } else {
          aiResponse.message = "❌ Couldn't find a note to edit. Please be more specific.";
        }
        break;

      case 'generate':
        const generatedContent = aiResponse.data.content;
        result = { content: generatedContent };
        aiResponse.message = "✅ Generated content for you";
        break;

      case 'organize':
        // Suggest organization based on content
        const unorganizedNotes = await Note.find({
          user: userId,
          isDeleted: false,
          $or: [
            { category: 'General' },
            { category: { $exists: false } },
            { tags: { $size: 0 } }
          ]
        }).limit(10);

        result = { suggestions: unorganizedNotes.map(n => ({
          id: n._id,
          title: n.title,
          suggestedCategory: n.title.split(' ')[0] || 'General',
          suggestedTags: n.title.split(' ').slice(0, 3).filter(w => w.length > 3)
        })) };
        aiResponse.message = `Found ${unorganizedNotes.length} note(s) that could be better organized`;
        break;
    }

    res.json({
      success: true,
      message: aiResponse.message,
      action: aiResponse.action,
      data: result
    });
  } catch (error) {
    console.error('AI Command Error:', error);
    res.status(500).json({ 
      success: false,
      message: error.message || "Failed to process AI command" 
    });
  }
};

// Get AI insights about user's notes
export const getAIInsights = async (req, res) => {
  try {
    const userId = req.user._id;
    const notes = await Note.find({ user: userId, isDeleted: false })
      .select('title content category tags isFavorite isArchived');

    const insights = await AIService.analyzeNotes(notes);

    res.json({
      success: true,
      insights
    });
  } catch (error) {
    console.error('AI Insights Error:', error);
    res.status(500).json({ 
      success: false,
      message: error.message || "Failed to get AI insights" 
    });
  }
};

// Generate content using AI
export const generateContent = async (req, res) => {
  try {
    const { prompt, context } = req.body;
    const userId = req.user._id;

    if (!prompt) {
      return res.status(400).json({ message: "Please provide a prompt" });
    }

    // Get user's notes for context
    const userNotes = context ? await Note.find({ user: userId, isDeleted: false })
      .select('title category tags')
      .limit(20) : [];

    const content = await AIService.generateContent(prompt, userNotes);

    res.json({
      success: true,
      content
    });
  } catch (error) {
    console.error('Content Generation Error:', error);
    res.status(500).json({ 
      success: false,
      message: error.message || "Failed to generate content" 
    });
  }
};


