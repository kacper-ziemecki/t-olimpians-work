// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Figura szachowa (fig) - XIX OIJ, III etap

    Obserwacje:
    1. Brzegi szachownicy nie przeszkadzają. Wybierzmy zestaw ruchów prowadzący do celu bez
       par przeciwnych (np. N i S - taką parę można po prostu usunąć). Wtedy zawsze któryś
       z pozostałych ruchów nie wyprowadza poza planszę: np. stojąc w dolnym wierszu, jakiś ruch
       nie idzie w dół (inaczej cel byłby pod planszą); w rogu blokowałaby nas tylko para
       przeciwnych skosów. Zatem pytamy: czy wektor (dw, dk) jest sumą dostępnych ruchów?
    2. Taki wektor musi leżeć w "stożku" ruchów: (dw, dk) = a*u + b*v dla pewnych dwóch ruchów
       u, v i rzeczywistych a, b >= 0 (na płaszczyźnie wystarczą 2 wektory). Sprawdzamy każdą
       parę wzorami Cramera na wyznacznikach (dla równoległych u, v - leżenie na półprostej u).
    3. Do tego warunek "kraty": jeśli są tylko skosy, każdy ruch zmienia dw + dk o liczbę
       parzystą, więc dw + dk musi być parzyste.
    4. Te dwa warunki wystarczą: ruchy króla mają małe wyznaczniki (|det| <= 2), a jedyny
       "dziurawy" przypadek - dwa prostopadłe skosy (det = 2) - psuje tylko parzystość, którą
       naprawia dowolny ruch prosty (np. E + NW = N). Sprawdzone brutem na małych planszach.
    Złożoność: O(N * D^2).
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

// wyznacznik wektorów (a, b) i (c, d)
ll det(ll a, ll b, ll c, ll d){ return a * d - b * c; }

void solve(){
    // ruch = (zmiana wiersza, zmiana kolumny)
    map<string, pair<ll, ll>> kier = {{"N", {1, 0}}, {"S", {-1, 0}}, {"E", {0, 1}}, {"W", {0, -1}},
        {"NE", {1, 1}}, {"NW", {1, -1}}, {"SE", {-1, 1}}, {"SW", {-1, -1}}};
    int d;
    cin >> d;
    vector<pair<ll, ll>> v(d);
    bool tylkoSkosy = true;
    for(auto &ruch : v){
        string s;
        cin >> s;
        ruch = kier[s];
        if(ruch.first == 0 || ruch.second == 0) tylkoSkosy = false;
    }
    ll pw, pk;
    int n;
    cin >> pw >> pk >> n;
    while(n--){
        ll w, k;
        cin >> w >> k;
        ll dw = w - pw, dk = k - pk;
        bool krata = !(tylkoSkosy && (dw + dk) % 2 != 0); // obs. 3
        bool stozek = false;                              // obs. 2
        for(auto [ur, uc] : v)
            for(auto [vr, vc] : v){
                ll D = det(ur, uc, vr, vc);
                if(D == 0){ // u, v równoległe - cel na półprostej u
                    if(det(ur, uc, dw, dk) == 0 && ur * dw + uc * dk > 0) stozek = true;
                }
                else{ // (dw, dk) = (A / D) * u + (B / D) * v
                    ll A = det(dw, dk, vr, vc), B = det(ur, uc, dw, dk);
                    if(A * D >= 0 && B * D >= 0) stozek = true;
                }
            }
        cout << (krata && stozek ? "TAK" : "NIE") << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
