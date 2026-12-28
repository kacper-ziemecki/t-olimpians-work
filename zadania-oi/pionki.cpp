// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Kolejnosc ruchow nie ma znaczenia, a dwa ruchy w to samo pole sie znosza - kazde pole wybieramy 0 lub 1 raz.
// 2. Dla ustalonego koloru docelowego dostajemy uklad 64 rownan liniowych mod 2 z 64 niewiadomymi.
// 3. Macierz ukladu ma pelny rzad, wiec rozwiazanie jest dokladnie jedno - wystarczy eliminacja Gaussa.
// 4. Liczymy wynik dla obu kolorow docelowych i bierzemy krotszy.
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

string t[8];

// zwraca numery pol, ktore trzeba wybrac, aby cala plansza miala kolor cel
vector<int> gauss(char cel){
    vector<bitset<65>> m(64); // kolumna 64 = prawa strona rownania
    for(int i = 0; i < 64; i++){
        for(int j = 0; j < 64; j++)
            m[i][j] = max(abs(i / 8 - j / 8), abs(i % 8 - j % 8)) == 1;
        m[i][64] = t[i / 8][i % 8] != cel; // czy pole musi zmienic kolor
    }
    for(int k = 0; k < 64; k++){
        int p = k;
        while(!m[p][k]) p++;
        swap(m[p], m[k]);
        for(int i = 0; i < 64; i++)
            if(i != k && m[i][k]) m[i] ^= m[k];
    }
    vector<int> wyn;
    for(int i = 0; i < 64; i++)
        if(m[i][64]) wyn.pb(i + 1);
    return wyn;
}

void solve(){
    for(auto &s : t) cin >> s;
    vector<int> a = gauss('B'), b = gauss('C');
    if(b.size() < a.size()) swap(a, b);
    cout << a.size() << endl;
    for(int i = 0; i < (int)a.size(); i++) cout << a[i] << " \n"[i + 1 == (int)a.size()];
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
