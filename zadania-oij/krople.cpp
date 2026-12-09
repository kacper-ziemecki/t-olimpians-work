// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Krople (krople) - VIII OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Krople nie mogą się wyprzedzać, więc ostatnia spływa grupa zawierająca najwyższą kroplę.
    2. Symulacja zdarzeń: sąsiednie grupy (dolna a, górna b) zderzą się, gdy b jest szybsza
       (m_b > m_a), w chwili now + odstęp / (m_b - m_a) - o ile a nie spłynie wcześniej.
       Grupy w tym samym miejscu w tej samej chwili łączą się od razu (zderzenia potrójne).
    3. Kolejka priorytetowa zdarzeń z wersjami grup (nieaktualne zdarzenia pomijamy).
       Po połączeniu przeliczamy zdarzenia z sąsiadami nowej grupy.
    4. Pozycję liczymy zawsze względem bieżącej chwili (p - m * (t - t0)), żeby nie tracić
       precyzji; long double.
    Złożoność: O(n log n).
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

typedef long double ld;
const ld EPS = 1e-6;
int n;
vector<ld> p0, t0, m; // grupa: pozycja p0 w chwili t0, masa (= prędkość) m
vector<int> lo, wer;
vector<char> zyje;
priority_queue<tuple<ld,int,int,int,int>, vector<tuple<ld,int,int,int,int>>, greater<tuple<ld,int,int,int,int>>> pq;

ld pozycja(int i, ld t){ return p0[i] - m[i] * (t - t0[i]); }
ld wyjscie(int i){ return t0[i] + p0[i] / m[i]; }

void zaplanuj(int a, int b, ld now){ // a - dolna, b - górna
    if(a < 0 || b < 0) return;
    ld pa = pozycja(a, now), pb = pozycja(b, now), T;
    if(pa <= 0) return; // dolna już spłynęła
    if(pb - pa <= EPS) T = now; // są w tym samym miejscu
    else if(m[b] > m[a]) T = now + (pb - pa) / (m[b] - m[a]);
    else return;
    if(T < wyjscie(a)) pq.push({T, a, b, wer[a], wer[b]});
}

void solve(){
    long long l;
    cin >> n >> l;
    p0.resize(n); t0.assign(n, 0); m.resize(n);
    lo.resize(n); wer.assign(n, 0); zyje.assign(n, 1);
    vector<int> hi(n);
    vector<long long> mm(n), hh(n);
    for(auto &x : mm) cin >> x;
    for(auto &x : hh) cin >> x;
    vector<int> id(n); // krople od najniższej (na wszelki wypadek sortujemy)
    iota(id.begin(), id.end(), 0);
    stable_sort(id.begin(), id.end(), [&](int a, int b){ return hh[a] < hh[b]; });
    for(int i = 0; i < n; i++){ m[i] = mm[id[i]]; p0[i] = hh[id[i]]; }
    for(int i = 0; i < n; i++){ lo[i] = i - 1; hi[i] = (i + 1 < n ? i + 1 : -1); }
    for(int i = 0; i + 1 < n; i++) zaplanuj(i, i + 1, 0);
    while(!pq.empty()){
        auto [T, a, b, wa, wb] = pq.top();
        pq.pop();
        if(!zyje[a] || !zyje[b] || wer[a] != wa || wer[b] != wb) continue;
        // łączymy a z b, nowa grupa zostaje pod indeksem b
        p0[b] = pozycja(b, T); t0[b] = T; m[b] += m[a];
        wer[b]++; zyje[a] = 0;
        lo[b] = lo[a];
        if(lo[a] >= 0) hi[lo[a]] = b;
        zaplanuj(lo[b], b, T);
        zaplanuj(b, hi[b], T);
    }
    cout << fixed << setprecision(3) << (double)wyjscie(n - 1) << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
