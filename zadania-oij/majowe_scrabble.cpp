// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Majowe scrabble (scrabble) - IX OIG, zawody drużynowe, etap III

    Obserwacje:
    1. Stany gry to węzły drzewa trie słownika (prefiksy słów), a ruch to przejście do syna.
    2. Gracz na ruchu wygrywa <=> istnieje syn, który jest przegrywający dla przeciwnika.
       Liść (brak ruchu) jest przegrywający. Monika zaczyna w korzeniu.
    3. Synowie mają większe numery niż ojcowie, więc liczymy stany od końca bez rekurencji
       (słowo może mieć 500 000 liter). Trie trzyma synów na listach (mało pamięci).
    Złożoność: O(suma długości * 26).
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

void solve(){
    int n;
    cin >> n;
    vector<int> syn = {-1}, brat = {-1}, ojciec = {-1};
    vector<char> lit = {0};
    for(int i = 0; i < n; i++){
        string s;
        cin >> s;
        int v = 0;
        for(char c : s){
            int u = syn[v];
            while(u != -1 && lit[u] != c) u = brat[u]; // szukamy syna z literą c
            if(u == -1){                               // nowy węzeł
                u = lit.size();
                lit.pb(c); syn.pb(-1); brat.pb(syn[v]); ojciec.pb(v);
                syn[v] = u;
            }
            v = u;
        }
    }
    int k = lit.size();
    vector<bool> wygrywa(k, false);
    for(int v = k - 1; v > 0; v--)                 // syn jest gotowy przed ojcem
        if(!wygrywa[v]) wygrywa[ojciec[v]] = true; // ruch do przegrywającego syna
    cout << (wygrywa[0] ? "MONIKA" : "ADAM") << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
