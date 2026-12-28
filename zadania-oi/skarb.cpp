// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Straznik to stan (korytarz, kierunek). Nastepny stan jest wyznaczony jednoznacznie i odwracalny, wiec kazdy straznik od poczatku chodzi w kolko po cyklu dlugosci A.
// 2. Wchodzac do v z u skreca w prawo, czyli wybiera korytarz stojacy w v tuz przed u w kolejnosci zegarowej.
// 3. Straznicy o cyklach A i B spotkaja sie w komnacie, gdy ich chwile wizyt sa rowne modulo NWD(A, B). Takie spotkania powtarzaja sie w nieskonczonosc.
// 4. Dlatego straznicy z jednej spojnej skladowej grafu spotkan w koncu wiedza to samo. Laczymy ich struktura zbiorow rozlacznych i sumujemy informacje.
// 5. Pare sprawdzamy tablica mieszajaca na kluczach (chwila mod NWD, komnata). Pary juz polaczone pomijamy.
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

const int N = 105, T = 1 << 15;
int oj[N], dl[N];
bitset<N> inf[N];
vector<pair<int,int>> wiz[N]; // wizyty straznika w jednym okrazeniu: (chwila, komnata)
int klucz[T], czyj[T], nr;    // tablica mieszajaca; nr - numer biezacego sprawdzenia

int znajdz(int v){
    return oj[v] == v ? v : oj[v] = znajdz(oj[v]);
}

// miejsce klucza x w tablicy albo pierwsze wolne
int miejsce(int x){
    int i = x * 2654435769u >> 17;
    while(czyj[i] == nr && klucz[i] != x) i = (i + 1) % T;
    return i;
}

bool spotkaja(int a, int b){
    int g = __gcd(dl[a], dl[b]);
    nr++;
    for(auto [t, v] : wiz[a]){
        int x = t % g * 128 + v, i = miejsce(x);
        klucz[i] = x;
        czyj[i] = nr;
    }
    for(auto [t, v] : wiz[b]) if(czyj[miejsce(t % g * 128 + v)] == nr) return 1;
    return 0;
}

void solve(){
    int n, k, l;
    cin >> n;
    vector<vector<pair<int,int>>> g(n + 1);            // korytarze z komnaty zgodnie z zegarem: (dokad, dlugosc)
    vector<vector<int>> kt(n + 1, vector<int>(n + 1)); // kt[v][u] - miejsce korytarza do u na liscie v
    for(int i = 1; i <= n; i++){
        int ile;
        cin >> ile;
        g[i].resize(ile);
        for(int j = 0; j < ile; j++){
            cin >> g[i][j].first >> g[i][j].second;
            kt[i][g[i][j].first] = j;
        }
    }
    cin >> k >> l;
    for(int i = 1; i <= k; i++){
        int s, cel, m;
        cin >> s >> cel >> m;
        while(m--){
            int x;
            cin >> x;
            inf[i][x] = 1;
        }
        oj[i] = i;
        // jedno okrazenie
        int u = s, v = cel;
        do{
            wiz[i].pb({dl[i], u});
            dl[i] += g[u][kt[u][v]].second;
            int j = kt[v][u], ile = g[v].size();
            u = v;
            v = g[v][(j + ile - 1) % ile].first;
        }while(u != s || v != cel);
    }
    for(int i = 1; i <= k; i++)
        for(int j = 1; j < i; j++) if(znajdz(i) != znajdz(j) && spotkaja(i, j)){
            inf[znajdz(j)] |= inf[znajdz(i)];
            oj[znajdz(i)] = znajdz(j);
        }
    vector<int> wynik;
    for(int i = 1; i <= k; i++) if((int)inf[znajdz(i)].count() == l) wynik.pb(i);
    cout << wynik.size() << endl;
    for(int x : wynik) cout << x << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
