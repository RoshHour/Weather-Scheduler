# Weather Scheduler

A modern, responsive web application that helps you plan your week with precise weather forecasts. Select a location, weekday, and time of day to view detailed weather comparisons between "This Week" and "Next Week" with interactive charts and week navigation.

## Features

- **Location Search**: Smart autocomplete powered by Google Places API with automatic timezone detection
- **Flexible Scheduling**: Select any weekday and time of day (Morning, Afternoon, Evening) to get targeted forecasts
- **Week Navigation**: Navigate between weeks with intelligent data availability checking
- **Detailed Weather Cards**: Side-by-side comparison cards showing:
  - Weather conditions with animated icons
  - Temperature, wind speed, and precipitation probability
  - Interactive hourly charts (temperature, wind, precipitation)
  - Toggleable chart metrics
- **Smart Error Handling**: Graceful degradation with error cards when data is unavailable
- **Rate Limit Protection**: Toast notifications for API rate limits with fallback UI
- **Responsive Design**: Optimized for both desktop and mobile devices
- **Real-time Updates**: Fresh weather data with no caching
- **Default Location**: Automatic fallback to browser geolocation or IP-based location

## Tech Stack

### Frontend
- **Next.js 16.1.1** - React framework with App Router
- **React 19.2.3** - UI library
- **TypeScript 5** - Type safety
- **Tailwind CSS 4** - Utility-first CSS framework
- **shadcn/ui** - Reusable UI components
- **Recharts** - Interactive chart library
- **Sonner** - Toast notifications
- **Lucide React** - Icon library

### Backend
- **Next.js API Routes** - Serverless API endpoints
- **Visual Crossing Weather API** - Weather data provider
- **Google Places API** - Location autocomplete
- **Google Time Zone API** - Timezone resolution

### Development
- **Vitest** - Unit testing framework
- **Testing Library** - Component testing
- **ESLint** - Code linting
- **date-fns** - Date manipulation and timezone handling

## Prerequisites

- Node.js 20+ and npm
- Visual Crossing API key ([Get one here](https://www.visualcrossing.com/))
- Google Maps API key with Places API and Time Zone API enabled ([Get one here](https://developers.google.com/maps))

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd weather-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**

   Create a `.env.local` file in the root directory:
   ```env
   VISUAL_CROSSING_API_KEY=your_visual_crossing_api_key_here
   NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_google_maps_api_key_here
   ```

   **Important**:
   - The `NEXT_PUBLIC_` prefix makes the Google Maps key available to the browser (required for Places autocomplete)
   - Restrict your Google Maps API key to your domain in production
   - Visual Crossing API key stays server-side only

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**

   Navigate to [http://localhost:3000](http://localhost:3000)

## Available Scripts

```bash
npm run dev          # Start development server (localhost:3000)
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm test             # Run tests in watch mode
npm run test:ui      # Run tests with Vitest UI
npm run test:coverage # Generate test coverage report
```

## Project Structure

```
weather-app/
├── app/
│   ├── api/
│   │   └── weather/
│   │       └── route.ts              # Weather API endpoint
│   ├── layout.tsx                     # Root layout with metadata
│   └── page.tsx                       # Main application page
├── components/
│   ├── filters/
│   │   ├── FiltersBar.tsx            # Filter controls container
│   │   ├── LocationSearchInput.tsx   # Google Places autocomplete
│   │   ├── WeekdaySelect.tsx         # Weekday dropdown
│   │   ├── DayPartSelect.tsx         # Time of day dropdown
│   │   └── SubmitButton.tsx          # Submit button
│   ├── results/
│   │   ├── ResultsSection.tsx        # Results container with states
│   │   ├── WeekNavigator.tsx         # Week navigation controls
│   │   ├── WeatherCardsGrid.tsx      # Card grid layout
│   │   └── WeatherCard/
│   │       ├── WeatherCard.tsx       # Main card component
│   │       ├── ErrorWeatherCard.tsx  # Error state card
│   │       ├── WeatherCardHeader.tsx # Card title
│   │       ├── SummaryRow.tsx        # Weather summary
│   │       ├── DetailList.tsx        # Wind/rain details
│   │       └── WeatherChart.tsx      # Interactive hourly chart
│   └── ui/                            # shadcn/ui components
├── hooks/
│   ├── useDefaultLocation.ts         # Geolocation with fallback
│   ├── useLocationAutocomplete.ts    # Places API integration
│   ├── useWeekOffset.ts              # Week navigation state
│   └── useWeather.ts                 # Weather data fetching
├── lib/
│   ├── schedule/
│   │   └── scheduleCalculator.ts     # Date/timezone calculations
│   ├── api/
│   │   ├── visualCrossingClient.ts   # Weather API client
│   │   └── visualCrossingMapper.ts   # Data transformation
│   ├── geolocation/
│   │   ├── ipGeolocation.ts          # IP-based location
│   │   └── googlePlaces.ts           # Places API wrapper
│   └── constants.ts                   # App constants
├── types/
│   ├── weather.ts                     # Weather type definitions
│   ├── location.ts                    # Location types
│   └── schedule.ts                    # Schedule types
└── __tests__/
    └── unit/
        ├── scheduleCalculator.test.ts # Schedule logic tests
        └── visualCrossingMapper.test.ts # Mapper tests
```

## API Documentation

### POST `/api/weather`

Fetches weather data for selected location, weekday, and time of day.

**Request Body**:
```json
{
  "location": {
    "label": "San Francisco, CA, USA",
    "lat": 37.7749,
    "lon": -122.4194,
    "timezone": "America/Los_Angeles"
  },
  "weekday": "FRIDAY",
  "partOfDay": "AFTERNOON",
  "weekOffset": 0,
  "unitGroup": "us"
}
```

**Response** (200 OK):
```json
{
  "meta": {
    "resolvedAddress": "San Francisco, CA, USA",
    "timezone": "America/Los_Angeles",
    "unitGroup": "us",
    "weekOffset": 0,
    "weekday": "FRIDAY",
    "partOfDay": "AFTERNOON"
  },
  "cards": [
    {
      "kind": "THIS",
      "dateISO": "2026-01-09",
      "title": "This Friday the 9th",
      "summary": {
        "conditions": "Partly Cloudy",
        "temp": 62,
        "icon": "partly-cloudy-day",
        "windSpeed": 8,
        "precipProb": 10,
        "precipText": "10% chance rain"
      },
      "chart": {
        "times": ["12 pm", "1 pm", "2 pm", "3 pm", "4 pm"],
        "series": {
          "temp": [60, 62, 63, 62, 61],
          "windspeed": [7, 8, 9, 8, 7],
          "precipprob": [5, 10, 15, 10, 5]
        }
      },
      "dayPart": "AFTERNOON",
      "hasError": false
    },
    {
      "kind": "NEXT",
      "dateISO": "2026-01-16",
      "title": "Next Friday the 16th",
      "summary": { /* same structure */ },
      "chart": { /* same structure */ },
      "dayPart": "AFTERNOON",
      "hasError": false
    }
  ]
}
```

**Error Response** (429 - Rate Limit):
```json
{
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "message": "Maximum daily usage limit reached, please try again later"
  }
}
```

**Error Response** (400 - Validation):
```json
{
  "error": {
    "code": "INVALID_REQUEST",
    "message": "weekday must be one of: MONDAY, TUESDAY, ..."
  }
}
```

## Key Features

### Time of Day Windows

- **Morning**: 8:00 AM - 12:00 PM
- **Afternoon**: 12:00 PM - 5:00 PM
- **Evening**: 5:00 PM - 9:00 PM

### Data Aggregation

Weather summaries aggregate hourly data within the selected time window:
- **Temperature**: Average of hourly temps (rounded)
- **Wind Speed**: Average of hourly wind speeds (rounded)
- **Precipitation**: Maximum probability across hours
- **Conditions**: Most common weather condition (mode)
- **Icon**: Most common icon (mode)

### Location Fallback Chain

1. User selects location via autocomplete
2. Browser geolocation API (if permitted)
3. IP-based geolocation (ipapi.co)
4. Default: New York City (40.7128, -74.0060, America/New_York)

### Error Handling

- **Missing hourly data**: Shows error card for affected day, displays other card if available
- **API failures**: Shows error cards with friendly messages
- **Rate limits**: Toast notification only, preserves previous data
- **Network errors**: Retry button with manual refetch

### Caching Policy

- **No caching**: All weather data fetched fresh (`Cache-Control: no-store`)
- **No retries**: Single attempt per request
- **Manual retry**: User-initiated via "Try Again" button

## Testing

The project includes comprehensive unit tests for core business logic:

```bash
# Run tests in watch mode
npm test

# Run tests with UI
npm run test:ui

# Generate coverage report
npm run test:coverage
```

**Test Coverage**:
- Schedule calculation and timezone handling
- Hourly data filtering by time windows
- Weather data aggregation (averages, mode, max)
- Date formatting and ordinal suffix generation
- Edge cases (DST transitions, missing data, etc.)

## Development

### Adding New Features

1. **Types**: Define TypeScript interfaces in `types/`
2. **Components**: Create reusable components in `components/`
3. **Hooks**: Add custom hooks in `hooks/`
4. **API Routes**: Extend `app/api/` for new endpoints
5. **Tests**: Write unit tests in `__tests__/`

### Code Style

- TypeScript strict mode enabled
- ESLint for code quality
- Functional components with hooks
- Modular architecture with clear separation of concerns

### Environment Setup

The app uses Next.js 16 with the App Router:
- Server components by default
- Client components marked with `"use client"`
- API routes in `app/api/`
- No `pages/` directory

## Production Deployment

### Build and Deploy

```bash
# Create production build
npm run build

# Start production server
npm start
```

### Vercel Deployment

This app is optimized for [Vercel](https://vercel.com):

1. Push code to GitHub
2. Import repository in Vercel
3. Add environment variables in project settings
4. Deploy

### Environment Variables (Production)

Add these in your hosting platform:
- `VISUAL_CROSSING_API_KEY` - Server-side only
- `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` - Client-side (restrict by domain!)

## API Rate Limits

**Visual Crossing**:
- Free tier: 1,000 requests/day
- Rate limit: Configurable based on plan
- 429 error triggers toast notification

**Google Places**:
- Autocomplete charged per session
- Debounced to 300ms to reduce calls
- Minimum 3 characters to trigger search

## Browser Support

- Modern browsers (Chrome, Firefox, Safari, Edge)
- ES2020+ features
- CSS Grid and Flexbox
- Geolocation API (optional)

## License

This project is private and proprietary.

## Acknowledgments

- Weather data provided by [Visual Crossing](https://www.visualcrossing.com/)
- Location services by [Google Maps Platform](https://developers.google.com/maps)
- UI components from [shadcn/ui](https://ui.shadcn.com/)
- Icons from [Lucide](https://lucide.dev/)
