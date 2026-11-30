// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Piramida liczbowa (pir) - XVII OIJ, III etap

    Obserwacje:
    1. Cała piramida wynika z dolnego wiersza b[0..K-1], a szczyt to iloczyn b[i]^C(K-1, i)
       (C - symbol Newtona: tyle jest ścieżek z b[i] na szczyt). Każdy taki wiersz liczb >= 1
       z iloczynem równym N jest poprawny, np. b = (N, 1, ..., 1) - odpowiedź NIE nigdy nie wystąpi.
    2. Każda komórka dzieli komórkę nad sobą, więc dzieli N <= 10^12: brak przepełnień, a suma
       całej piramidy <= 1275 * 10^12.
    3. Jeśli b[i] >= 2, to 2^C(K-1, i) <= N, czyli C(K-1, i) <= 39. Środkowe pozycje z dużym
       współczynnikiem muszą więc być jedynkami, a pozostałe mają mało możliwości (b^C musi dzielić N).
    4. Przeglądamy rekurencyjnie wszystkie możliwe środki b[1..K-2] (b^C | reszta), a na końce
       b[0] * b[K-1] = reszta - wszystkie pary dzielników. Dla każdego wiersza liczymy sumę piramidy
       w O(K^2) i bierzemy najmniejszą. Takich wierszy jest niewiele (dla N <= 10^12 co najwyżej rzędu
       10^5, a przy dużym K tylko pary dzielników N, czyli <= 6720).
    Złożoność: O(liczba dolnych wierszy * K^2).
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

ll N;
int K;
vector<ll> dzielniki;  // dzielniki N rosnąco
vector<ll> wsp;        // wsp[i] = C(K-1, i) obcięte do 64 (większe i tak wymuszają jedynkę)
vector<ll> dol, najDol;
ll najSuma = -1;

ll potega(ll b, ll e, ll lim){ // b^e, a gdy przekracza lim, to lim + 1
    ll r = 1;
    for(ll i = 0; i < e; i++){
        if(r > lim / b) return lim + 1;
        r *= b;
    }
    return r;
}

ll sumaPiramidy(vector<ll> w){ // suma wszystkich komórek dla dolnego wiersza w
    ll s = 0;
    while(true){
        for(ll x : w) s += x;
        if(w.size() == 1) return s;
        for(int i = 0; i + 1 < (int)w.size(); i++) w[i] *= w[i+1]; // wiersz wyżej (obs. 2)
        w.pop_back();
    }
}

void dfs(int i, ll reszta){ // ustalamy b[i] dla środka, na końcu oba końce (obs. 4)
    if(i == K - 1){
        for(ll d : dzielniki){
            if(d > reszta) break;
            if(reszta % d) continue;
            dol[0] = d;
            dol[K-1] = reszta / d;
            ll s = sumaPiramidy(dol);
            if(najSuma == -1 || s < najSuma){
                najSuma = s;
                najDol = dol;
            }
        }
        return;
    }
    for(ll d : dzielniki){
        ll p = potega(d, wsp[i], reszta);
        if(p > reszta) break; // dzielniki rosną, więc dalej też za dużo (obs. 3)
        if(reszta % p) continue;
        dol[i] = d;
        dfs(i + 1, reszta / p);
    }
    dol[i] = 1;
}

void solve(){
    cin >> N >> K;
    for(ll d = 1; d * d <= N; d++)
        if(N % d == 0){
            dzielniki.pb(d);
            if(d != N / d) dzielniki.pb(N / d);
        }
    sort(dzielniki.begin(), dzielniki.end());

    vector<vector<ll>> C(K, vector<ll>(K, 0)); // trójkąt Pascala z obcięciem do 64
    for(int a = 0; a < K; a++){
        C[a][0] = 1;
        for(int b = 1; b <= a; b++) C[a][b] = min(64LL, C[a-1][b-1] + C[a-1][b]);
    }
    wsp = C[K-1];

    dol.assign(K, 1);
    dfs(1, N);

    if(najSuma == -1){ // nie zdarza się (obs. 1), ale zgodnie z treścią
        cout << "NIE" << endl;
        return;
    }
    vector<vector<ll>> rzedy; // od dołu
    vector<ll> w = najDol;
    while(true){
        rzedy.pb(w);
        if(w.size() == 1) break;
        for(int i = 0; i + 1 < (int)w.size(); i++) w[i] *= w[i+1];
        w.pop_back();
    }
    for(int r = K - 1; r >= 0; r--){
        for(int i = 0; i < (int)rzedy[r].size(); i++) cout << rzedy[r][i] << (i + 1 < (int)rzedy[r].size() ? ' ' : '\n');
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
