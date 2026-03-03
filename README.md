## Dugtungan version 2

Dugtungan is a real-time, turn-based Filipino word game built with Next.js and Convex. Players are given a syllable and must submit valid Tagalog words that contain it. The game validates words against a curated dictionary and tracks match history, attempts, and player statistics.

This project is a redesigned and restructured version of an earlier implementation, focusing on cleaner architecture, improved data modeling, and real-time multiplayer readiness.

### Tech Stack

Frontend: Next.js (App Router), React | Backend / Database: Convex | Language: TypeScript | Dictionary: Curated Tagalog word list (~11k words [currently saved in local deployment], will be adding more soon via earlier implementation's API)

### Planned Improvements

Authentication integration | Persistent user accounts | Ranked mode | XP and achievement system | Lives system for invalid attempts | Room joining via code | Match history dashboard | Performance optimizations for large datasets

### Credits and Sources

- Dictionaries:
KWF Diksiyonaryo (kwfdiksiyonaryo.ph) | Diksiyonaryo.ph

- Data Sources:
Tagalog Word List: PinoyDictionary.com (compiled by Austin Zuniga) and Wiktionary, continuously verified using KWF Diksiyonaryo and Diksiyonaryo.ph
