# Universal Search Engine & Voice Calculator

A cutting-edge web application combining unified search capabilities with an intelligent voice-powered calculator. Built with Flask, Google Cloud Vision API, and advanced natural language processing.

## 🌟 Features

### 🔍 **Unified Search Engine**
- **Text Search**: Traditional keyword-based web search
- **Image Search**: Upload, drag & drop, or paste images for AI-powered analysis
- **Voice Search**: Hands-free search using Web Speech API
- **Multi-Input Support**: Seamlessly switch between text and image inputs

### 🧮 **Voice Calculator**
- **Natural Language Math**: Speak expressions like "two plus three" or "square root of sixteen"
- **Advanced Operations**: 
  - Basic: Addition, subtraction, multiplication, division
  - Advanced: Square root, powers, percentages
  - Functions: sin, cos, tan, log, exponential
- **Smart Parsing**: Converts spoken words to mathematical expressions
- **Calculation History**: Track and reuse previous calculations
- **Manual Input**: Type expressions directly for quick calculations

### 🤖 **AI-Powered Image Analysis**
- **Label Detection**: Identify objects, scenes, and concepts
- **Landmark Recognition**: Detect famous landmarks and locations
- **Text Extraction (OCR)**: Extract text from images
- **Intelligent Search**: Automatically searches web based on image content

### 🎤 **Voice Integration**
- **Dual Voice Modes**: Separate voice inputs for search and calculations
- **Real-time Feedback**: Visual indicators during voice recognition
- **Multi-language Support**: Configurable language settings
- **Error Handling**: Graceful fallbacks for voice recognition issues

### 🎨 **Modern UI/UX**
- **Mode Switching**: Toggle between Search and Calculator modes
- **Responsive Design**: Works flawlessly on desktop, tablet, and mobile
- **Smooth Animations**: Engaging transitions and visual feedback
- **Dark-themed Calculator**: Professional calculator display
- **Accessibility**: Keyboard shortcuts and screen reader friendly

## 🛠️ Tech Stack

### Backend
- **Python 3.8+**: Core language
- **Flask 3.0**: Web framework
- **Google Cloud Vision API**: Image analysis
- **Math Module**: Advanced mathematical operations

### Frontend
- **HTML5**: Modern semantic markup
- **CSS3**: Advanced styling with gradients and animations
- **Vanilla JavaScript**: No framework dependencies
- **Web Speech API**: Voice recognition
- **LocalStorage**: Calculation history persistence

### APIs & Services
- **Google Cloud Vision API**: Image analysis and OCR
- **DuckDuckGo API**: Web search results
- **Web Speech API**: Voice input recognition

## 📦 Installation

### Prerequisites
- Python 3.8 or higher
- Google Cloud account with Vision API enabled
- Modern web browser (Chrome, Edge, or Safari recommended)

### Step 1: Clone Repository

```bash
git clone <your-repo-url>
cd universal-search-calculator
```

### Step 2: Create Project Structure

```
universal-search-calculator/
├── app.py
├── requirements.txt
├── README.md
├── .env
├── templates/
│   └── index.html
├── static/
│   ├── style.css
│   └── script.js
└── uploads/  (auto-created)
```

### Step 3: Install Dependencies

```bash
# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Install packages
pip install -r requirements.txt
```

### Step 4: Setup Google Cloud Vision API

#### 1. Create Google Cloud Project
- Go to [Google Cloud Console](https://console.cloud.google.com/)
- Create new project or select existing
- Enable **Cloud Vision API**

#### 2. Create Service Account
- Navigate to **IAM & Admin** → **Service Accounts**
- Click **Create Service Account**
- Name: "vision-api-user"
- Role: **Cloud Vision API User**

#### 3. Generate JSON Key
- Click on service account
- Go to **Keys** tab
- **Add Key** → **Create New Key** → **JSON**
- Download and save securely

#### 4. Configure Environment

Create `.env` file:
```bash
GOOGLE_APPLICATION_CREDENTIALS=path/to/your/service-account-key.json
FLASK_ENV=development
FLASK_DEBUG=True
SECRET_KEY=your-secret-key-here
```

Or set environment variable:
```bash
# Windows (Command Prompt):
set GOOGLE_APPLICATION_CREDENTIALS=C:\path\to\key.json

# Windows (PowerShell):
$env:GOOGLE_APPLICATION_CREDENTIALS="C:\path\to\key.json"

# macOS/Linux:
export GOOGLE_APPLICATION_CREDENTIALS="/path/to/key.json"
```

### Step 5: Run Application

```bash
python app.py
```

Access at: `http://localhost:5000`

## 🎯 Usage Guide

### Search Mode

#### Text Search
1. Click **Search Mode** button
2. Type query in search box
3. Press Enter or click **Search**
4. Browse results with titles, descriptions, and links

#### Voice Search
1. Click microphone icon
2. Allow microphone permissions
3. Speak your query clearly
4. Results appear automatically

#### Image Search
1. **Upload**: Click image icon, select file
2. **Drag & Drop**: Drag image onto page
3. **Paste**: Copy image, press Ctrl+V (Cmd+V on Mac)
4. Click **Search** to analyze
5. View AI-detected labels and search results

### Calculator Mode

#### Voice Calculator
1. Click **Calculator Mode** button
2. Click **Speak Math Expression** button
3. Say your calculation clearly:
   - "two plus three"
   - "five times seven minus ten"
   - "square root of sixteen"
   - "two to the power of eight"
4. Result appears automatically

#### Manual Calculator
1. Type expression in input field:
   - Basic: `2 + 3`, `10 * 5 - 3`
   - Advanced: `sqrt(144)`, `2 ** 8`
   - Functions: `sin(90)`, `log(100)`
2. Press Enter or click **Calculate**
3. View result in display

#### Calculation History
- View past calculations
- Click any history item to reuse
- Clear history with **Clear** button
- History persists across sessions

### Supported Math Operations

| Operation | Voice Input | Text Input | Example |
|-----------|-------------|------------|---------|
| Addition | "plus", "add" | `+` | `2 + 3` |
| Subtraction | "minus", "subtract" | `-` | `5 - 2` |
| Multiplication | "times", "multiply" | `*` | `4 * 6` |
| Division | "divide", "over" | `/` | `10 / 2` |
| Power | "to the power of" | `**` | `2 ** 8` |
| Square Root | "square root of" | `sqrt()` | `sqrt(16)` |
| Percentage | "percent of" | `*0.01*` | `50*0.01*200` |

## 🎨 Features Deep Dive

### Natural Language Processing

The calculator uses advanced NLP to parse voice inputs:

```python
Voice Input: "two plus three times five"
Parsed: 2+3*5
Result: 17

Voice Input: "square root of one hundred forty four"
Parsed: sqrt(144)
Result: 12.0

Voice Input: "twenty five percent of two hundred"
Parsed: 25*0.01*200
Result: 50.0
```

### Image Analysis Workflow

1. **Upload/Paste**: User provides image
2. **Vision API Analysis**:
   - Label detection (objects, scenes)
   - Landmark recognition (famous places)
   - Text extraction (OCR)
3. **Query Generation**: AI selects best keywords
4. **Web Search**: DuckDuckGo searches based on keywords
5. **Results Display**: Organized, clickable results

### Security Features

- ✅ Input validation on all endpoints
- ✅ File type and size restrictions
- ✅ XSS prevention with HTML escaping
- ✅ Safe math evaluation (no arbitrary code execution)
- ✅ Secure filename handling
- ✅ Environment variable protection

## 📊 API Endpoints

### `/` - Home Page
- **Method**: GET
- **Description**: Renders main application interface

### `/search` - Unified Search
- **Method**: POST
- **Form Data**:
  - `query` (optional): Text search query
  - `image` (optional): Image file
- **Response**: JSON with search results and vision analysis

### `/calculate` - Calculator
- **Method**: POST
- **JSON Body**: `{ "expression": "2 + 3" }`
- **Response**: JSON with result and parsed expression

### `/health` - Health Check
- **Method**: GET
- **Response**: Service status and feature availability

## 🔧 Configuration

### Environment Variables

```bash
# Google Cloud Vision
GOOGLE_APPLICATION_CREDENTIALS=path/to/credentials.json

# Flask Settings
FLASK_ENV=development
FLASK_DEBUG=True
SECRET_KEY=your-secret-key

# Server Configuration
HOST=0.0.0.0
PORT=5000

# Upload Settings
MAX_CONTENT_LENGTH=16777216  # 16MB
UPLOAD_FOLDER=uploads
```

### Browser Compatibility

| Feature | Chrome | Edge | Safari | Firefox |
|---------|--------|------|--------|---------|
| Search | ✅ | ✅ | ✅ | ✅ |
| Voice Input | ✅ | ✅ | ✅ | ⚠️ Limited |
| Image Upload | ✅ | ✅ | ✅ | ✅ |
| Calculator | ✅ | ✅ | ✅ | ✅ |

## 🐛 Troubleshooting

### Vision API Issues

**Problem**: "Google Vision API not configured"

**Solutions**:
1. Verify `GOOGLE_APPLICATION_CREDENTIALS` path
2. Check JSON key file validity
3. Confirm Vision API is enabled
4. Restart Flask application

### Voice Recognition Not Working

**Problem**: Microphone button unresponsive

**Solutions**:
1. Use Chrome, Edge, or Safari
2. Grant microphone permissions
3. Check HTTPS connection (required in production)
4. Verify microphone is connected and working

### Calculator Errors

**Problem**: "Invalid mathematical expression"

**Solutions**:
1. Check syntax: Use `*` for multiplication, not `x`
2. Close all parentheses
3. Use proper function names: `sqrt()`, not `squareroot()`
4. Try manual input if voice fails

### Search Returns No Results

**Problem**: Empty result set

**Solutions**:
1. Try different keywords
2. Check internet connection
3. DuckDuckGo API may have limited coverage
4. Results redirect to DuckDuckGo for full search

## 🚀 Advanced Features

### Custom Math Functions

Add to `app.py`:
```python
safe_dict = {
    'sqrt': math.sqrt,
    'custom_func': lambda x: x ** 2 + 2 * x + 1,
    # Add more functions
}
```

### Extended Voice Commands

Modify `parse_math_expression()` to add:
- Temperature conversions
- Unit conversions
- Date calculations
- More number word mappings

### API Rate Limiting

Implement caching:
```python
from functools import lru_cache

@lru_cache(maxsize=100)
def cached_search(query):
    return search_duckduckgo(query)
```

## 📈 Future Enhancements

- [ ] Multiple search engine support (Bing, Google)
- [ ] User authentication and saved searches
- [ ] Advanced calculator functions (integrals, matrices)
- [ ] Graph plotting for equations
- [ ] Multi-language voice support
- [ ] Dark mode toggle
- [ ] Export results (PDF, CSV)
- [ ] Collaborative calculations (shared history)
- [ ] Mobile app version
- [ ] AI-powered query suggestions

## 📄 License

This project is open source and available for educational and personal use.

## 🤝 Contributing

Contributions welcome! Please:
1. Fork repository
2. Create feature branch
3. Make changes with tests
4. Submit pull request

## 💡 Tips & Best Practices

### Voice Input
- Speak clearly and at moderate pace
- Use simple, direct language
- Avoid background noise
- Wait for "Listening..." indicator

### Image Search
- Use high-quality, well-lit images
- Clear, focused subjects work best
- Supported formats: PNG, JPG, JPEG, GIF, WEBP
- Max file size: 16MB

### Calculator
- Voice works best with simple expressions
- Use manual input for complex calculations
- Check calculation history for accuracy
- Clear history periodically for performance

## 📞 Support

For issues or questions:
1. Check troubleshooting section
2. Review API documentation
3. Verify environment setup
4. Check browser console for errors

## 🙏 Credits

- **Flask**: Lightweight web framework
- **Google Cloud Vision API**: AI-powered image analysis
- **DuckDuckGo**: Privacy-focused search
- **Web Speech API**: Browser voice recognition
- **Font Awesome**: Beautiful icons
- **Math.js**: Mathematical operations

---

**Built with ❤️ for seamless search and calculation experiences**

*Last Updated: November 2024*