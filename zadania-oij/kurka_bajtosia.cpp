// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Kurka Bajtosia (kur) - XX OIJ, III etap

    Obserwacje:
    1. Dzielimy płaszczyznę na kratki 2x2 o narożnikach w punktach parzystych. Trasa biegnie po bokach
       kratek, więc środki kratek (obie współrzędne nieparzyste) nigdy na niej nie leżą.
    2. Wracamy przez środki kratek. Przejście do sąsiedniej kratki przez środek wspólnego boku jest
       bezpieczne, gdy ten bok nie należy do trasy. Jeśli żadnej kratki nie odwiedzimy dwa razy,
       powrót nie dotknie ani trasy, ani siebie.
    3. Spacer W "z prawą ręką na trasie" przechodzi przez kratki przylegające do trasy z prawej strony,
       a przy skręcie w lewo także przez kratkę narożną. Nie przecina trasy i łączy kratkę przy S
       z kratką przy E. Przykładowe wyjścia z treści to dokładnie W.
    4. Gdy L_i dzielą się przez 4, W nie powtarza kratek. Ogólnie W wchodzi w ślepe korytarze
       szerokości 2 i wraca nimi. Usuwamy więc pętle: idziemy po W ze stosem, a gdy trafimy
       na kratkę, która już jest na stosie, zdejmujemy wszystko, co leży za nią.
    5. Idziemy całymi prostymi kawałkami W (przebiegami). Kolizję na tej samej prostej znajdujemy
       w mapie przedziałów stosu dla tej prostej. Kolizja prostopadła jest możliwa tylko w kratce,
       która jest końcem przebiegu. Kratka wewnątrz przebiegu przylega bokiem do trasy, a dwa
       prostopadłe boki to kolejne odcinki trasy ze skrętem w prawo, czyli koniec przebiegu.
       Wystarczy więc sprawdzić O(N) kratek końcowych.
    6. Każdy przebieg dokłada najwyżej 1 odcinek stosu, a każda kolizja jakiś zdejmuje. Powrót po
       ostatnim odcinku stosu zdejmujemy w całości od razu. Wynik ma <= N + 5 odcinków.
    7. Łączniki: z E idziemy 1 w prawo i do środka kratki, a na końcu (1,1) -> (1,0) -> (0,0).
       Jeśli ścieżka i tak przechodzi przez E+prawo albo przez (1,0), pomijamy skrajną kratkę.
    8. Dwa sklejone przebiegi mogą dać odcinek długości 2*10^9 + 2 (tylko w sztucznych testach).
       Wtedy liczymy to samo dla lustrzanego odbicia trasy (L <-> R), czyli idziemy lewą stroną.
    Złożoność: O(N log N).
*/
#include<bits/stdc++.h>
#include<ext/pb_ds/tree_policy.hpp>
#include<ext/pb_ds/assoc_container.hpp>
using namespace std;
using namespace __gnu_pbds;
typedef tree<int, null_type, less<int>, rb_tree_tag, tree_order_statistics_node_update> pbds;
#define endl '\n'
#define pb push_back
void dbg_out(){cout << endl; }
template<typename Head, typename... Tail> void dbg_out(Head H, Tail... T){cout << ' ' << H; dbg_out(T...);}
#define dbg(...) cout << '(' << #__VA_ARGS__ << "):", dbg_out(__VA_ARGS__)

typedef long long ll;
const ll INF = LLONG_MAX;
// kierunki: 0 = N, 1 = E, 2 = S, 3 = W; skręt w prawo = +1, w lewo = +3 (mod 4)
const ll DX[4] = {0, 1, 0, -1}, DY[4] = {1, 0, -1, 0};
// w skali 1/2 kratka = jej lewy dolny róg; kratka po prawej kroku z punktu A w kierunku d to A + (OX[d], OY[d])
const ll OX[4] = {0, 0, -1, -1}, OY[4] = {0, -1, -1, 0};

struct Run { ll x, y, len; int d; };       // przebieg: kratki (x,y) + t*d dla t = 0..len
struct Seg { ll sx, sy, ex, ey; int d; };   // odcinek stosu: kratki (start, koniec] w kierunku d

vector<Seg> st;                            // stos = ścieżka bez pętli, zaczyna się w kratce bazowej
ll bx, by;                                 // kratka bazowa (przy starcie S)
map<pair<ll, ll>, pair<ll, int>> H, V;     // (prosta, lo) -> (hi, nr odcinka) dla odcinków poziomych / pionowych

// dodaje / usuwa przedział kratek odcinka i w mapie jego prostej
void upd(int i, bool add){
    Seg &s = st[i];
    bool hor = s.d % 2;
    ll a = hor ? s.sx + DX[s.d] : s.sy + DY[s.d], b = hor ? s.ex : s.ey, line = hor ? s.sy : s.sx;
    auto &M = hor ? H : V;
    if(add) M[{line, min(a, b)}] = {max(a, b), i};
    else M.erase({line, min(a, b)});
}

// numer odcinka stosu zawierającego kratkę (x,y); -1 = kratka bazowa, -2 = nie ma jej na stosie
int findCell(ll x, ll y){
    if(x == bx && y == by) return -1;
    auto it = H.upper_bound({y, x});
    if(it != H.begin() && prev(it)->first.first == y && prev(it)->second.first >= x) return prev(it)->second.second;
    it = V.upper_bound({x, y});
    if(it != V.begin() && prev(it)->first.first == x && prev(it)->second.first >= y) return prev(it)->second.second;
    return -2;
}

// powrót prawą stroną trasy: lista ruchów (kierunek, długość) od E do S; pierwszy ruch to "w prawo" względem E
vector<pair<int, ll>> calc(int n, const vector<ll> &len, const vector<char> &tr){
    st.clear(); H.clear(); V.clear();

    // wierzchołki trasy (skala 1/2) i kierunki odcinków
    vector<ll> ax(n + 1, 0), ay(n + 1, 0);
    vector<int> dir(n);
    int d = 0;
    for(int i = 0; i < n; i++){
        dir[i] = d;
        ax[i + 1] = ax[i] + DX[d] * len[i];
        ay[i + 1] = ay[i] + DY[d] * len[i];
        if(i < n - 1) d = (tr[i] == 'R') ? (d + 1) % 4 : (d + 3) % 4;
    }

    // przebiegi W: prawe kratki odcinka, przedłużone o kratkę narożną przy skręcie w lewo
    vector<Run> runs(n);
    for(int i = 0; i < n; i++){
        int dd = dir[i];
        ll ts = (i > 0 && tr[i - 1] == 'L') ? -1 : 0;
        ll te = (i < n - 1 && tr[i] == 'L') ? len[i] : len[i] - 1;
        runs[i] = {ax[i] + OX[dd] + ts * DX[dd], ay[i] + OY[dd] + ts * DY[dd], te - ts, dd};
    }

    // kratki końcowe przebiegów; dla każdego przebiegu ich pozycje na nim (w kolejności przejścia)
    vector<pair<ll, ll>> byRow, byCol; // (y, x) oraz (x, y)
    for(auto &r : runs){
        ll gx = r.x + DX[r.d] * r.len, gy = r.y + DY[r.d] * r.len;
        byRow.pb({r.y, r.x}); byRow.pb({gy, gx});
        byCol.pb({r.x, r.y}); byCol.pb({gx, gy});
    }
    sort(byRow.begin(), byRow.end()); byRow.erase(unique(byRow.begin(), byRow.end()), byRow.end());
    sort(byCol.begin(), byCol.end()); byCol.erase(unique(byCol.begin(), byCol.end()), byCol.end());
    vector<vector<ll>> spec(n);
    for(int i = 0; i < n; i++){
        Run &r = runs[i];
        if(r.len == 0) continue;
        bool hor = r.d % 2;
        auto &B = hor ? byRow : byCol;
        ll line = hor ? r.y : r.x, f = hor ? r.x : r.y, s = hor ? DX[r.d] : DY[r.d], g = f + s * r.len;
        auto lo = lower_bound(B.begin(), B.end(), make_pair(line, min(f, g)));
        auto hi = upper_bound(B.begin(), B.end(), make_pair(line, max(f, g)));
        for(auto it = lo; it != hi; ++it) spec[i].pb((it->second - f) * s);
        if(s < 0) reverse(spec[i].begin(), spec[i].end());
    }

    // usuwanie pętli z W (obs. 4-6)
    bx = runs[0].x; by = runs[0].y;
    for(int i = 0; i < n; i++){
        Run &r = runs[i];
        bool hor = r.d % 2;
        auto &M = hor ? H : V;
        ll line = hor ? r.y : r.x, f = hor ? r.x : r.y, s = hor ? DX[r.d] : DY[r.d];
        ll pos = 0; // stoimy w kratce r + pos*d, która jest wierzchołkiem stosu
        size_t p = 0;
        while(pos < r.len){
            // ostatni odcinek stosu ma przeciwny kierunek - wracamy po nim, więc zdejmujemy go od razu
            if(!st.empty() && st.back().d == (r.d + 2) % 4){
                Seg &T = st.back();
                ll avail = llabs(T.ex - T.sx) + llabs(T.ey - T.sy), step = min(r.len - pos, avail);
                upd(st.size() - 1, false);
                if(step == avail) st.pop_back();
                else { T.ex += DX[r.d] * step; T.ey += DY[r.d] * step; upd(st.size() - 1, true); }
                pos += step;
                continue;
            }
            // pierwsza kratka stosu na tej samej prostej (pozycje pos+1..len)
            ll c = INF, a = f + s * (pos + 1), b = f + s * r.len;
            auto it = M.upper_bound({line, a});
            if(it != M.begin() && prev(it)->first.first == line){
                ll h = prev(it)->second.first;
                if(h >= a) c = pos + 1;
                else if(s < 0 && h >= b) c = f - h;
            }
            if(c == INF && s > 0 && it != M.end() && it->first.first == line && it->first.second <= b) c = it->first.second - f;
            // pierwsza kratka końcowa przed c, która leży na stosie (kolizje prostopadłe)
            while(p < spec[i].size() && spec[i][p] <= pos) p++;
            while(p < spec[i].size() && spec[i][p] < c){
                ll q = spec[i][p];
                if(findCell(r.x + DX[r.d] * q, r.y + DY[r.d] * q) != -2){ c = q; break; }
                p++;
            }
            if(c == INF){ // brak kolizji - dokładamy resztę przebiegu
                ll cx = r.x + DX[r.d] * pos, cy = r.y + DY[r.d] * pos;
                ll gx = r.x + DX[r.d] * r.len, gy = r.y + DY[r.d] * r.len;
                if(!st.empty() && st.back().d == r.d){ // ten sam kierunek - przedłużamy ostatni odcinek
                    upd(st.size() - 1, false);
                    st.back().ex = gx; st.back().ey = gy;
                    upd(st.size() - 1, true);
                }
                else { st.pb({cx, cy, gx, gy, r.d}); upd(st.size() - 1, true); }
                pos = r.len;
            }
            else { // kolizja - cofamy stos do tej kratki (usuwamy pętlę)
                ll x = r.x + DX[r.d] * c, y = r.y + DY[r.d] * c;
                int j = findCell(x, y);
                while((int)st.size() > j + 1){ upd(st.size() - 1, false); st.pop_back(); }
                if(j >= 0 && (st[j].ex != x || st[j].ey != y)){
                    upd(j, false);
                    st[j].ex = x; st[j].ey = y;
                    upd(j, true);
                }
                pos = c;
            }
        }
    }

    // środki kratek ścieżki (oryginalne współrzędne) od kratki przy E do kratki przy S
    vector<pair<ll, ll>> cen = {{2 * bx + 1, 2 * by + 1}};
    for(auto &sg : st) cen.pb({2 * sg.ex + 1, 2 * sg.ey + 1});
    reverse(cen.begin(), cen.end());

    // kierunek ruchu z a do b (a != b, ruch wzdłuż osi)
    auto dirOf = [](pair<ll, ll> a, pair<ll, ll> b){
        return b.first > a.first ? 1 : b.first < a.first ? 3 : b.second > a.second ? 0 : 2;
    };
    int dN = dir[n - 1], rr = (dN + 1) % 4;
    ll Ex = 2 * ax[n], Ey = 2 * ay[n];
    pair<ll, ll> Ep = {Ex + DX[rr], Ey + DY[rr]}; // E przesunięte o 1 w prawo
    // ścieżka od razu idzie w kierunku dN, czyli przez Ep - pomijamy pierwszą kratkę (obs. 7)
    if(cen.size() >= 2 && dirOf(cen[0], cen[1]) == dN) cen.erase(cen.begin());
    // do kratki (1,1) wchodzimy od dołu, czyli przez (1,0) - pomijamy ostatnią kratkę
    pair<ll, ll> pv = cen.size() >= 2 ? cen[cen.size() - 2] : Ep;
    if(pv.first == 1 && pv.second <= 0) cen.pop_back();

    vector<pair<ll, ll>> pts = {{Ex, Ey}, Ep};
    for(auto &c : cen) pts.pb(c);
    pts.pb({1, 0});
    pts.pb({0, 0});

    // punkty -> ruchy (kierunek, długość); sklejamy kolejne ruchy w tym samym kierunku
    vector<pair<int, ll>> mv;
    for(size_t i = 1; i < pts.size(); i++){
        if(pts[i] == pts[i - 1]) continue;
        int dd = dirOf(pts[i - 1], pts[i]);
        ll L = llabs(pts[i].first - pts[i - 1].first) + llabs(pts[i].second - pts[i - 1].second);
        if(!mv.empty() && mv.back().first == dd) mv.back().second += L;
        else mv.pb({dd, L});
    }
    return mv;
}

void solve(){
    int n;
    cin >> n;
    vector<ll> len(n);
    vector<char> tr(n, 0);
    for(int i = 0; i < n; i++){
        cin >> len[i];
        len[i] /= 2; // wszystko liczymy w skali 1/2
        if(i < n - 1) cin >> tr[i];
    }

    vector<pair<int, ll>> mv = calc(n, len, tr);
    bool mirror = false;
    for(auto &m : mv) if(m.second > 2000000000LL) mirror = true;
    if(mirror){ // obs. 8: lustrzane odbicie trasy = zamiana L <-> R, wynik też odbijamy
        for(int i = 0; i < n - 1; i++) tr[i] = (tr[i] == 'L') ? 'R' : 'L';
        mv = calc(n, len, tr);
    }
    char R = mirror ? 'L' : 'R', L = mirror ? 'R' : 'L';

    // pierwszy "odcinek" to obrót w prawo w miejscu (M_1 = 0)
    cout << mv.size() + 1 << endl << "0 " << R << endl;
    for(size_t i = 0; i < mv.size(); i++){
        cout << mv[i].second;
        if(i + 1 < mv.size()) cout << ' ' << ((mv[i + 1].first - mv[i].first + 4) % 4 == 1 ? R : L);
        cout << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
