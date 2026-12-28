// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Trojkaty triangulacji sasiadujace przez przekatna tworza drzewo o stopniach co najwyzej 3.
// 2. Trojkat elementarny przecina spojny kawalek tego drzewa, ktory ma co najwyzej 3 liscie (po jednym na wierzcholek).
// 3. Kazdy taki kawalek da sie uzyskac, wiec szukamy najwiekszego poddrzewa z co najwyzej 3 liscmi.
// 4. Wybieramy srodek i dodajemy najdluzsze sciezki w kazda z co najwyzej 3 stron. Sprawdzenie wszystkich srodkow to O(n^2).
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

vector<vector<int>> g;

// liczba trojkatow na najdluzszej sciezce z v, bez wracania do ojca
int glab(int v, int ojciec){
    int naj = 0;
    for(int u : g[v]) if(u != ojciec) naj = max(naj, glab(u, v));
    return naj + 1;
}

void solve(){
    int n;
    cin >> n;
    g.resize(n - 2);
    map<pair<int,int>, int> bok; // bok -> trojkat, ktory go juz ma
    for(int i = 0; i < n - 2; i++){
        int t[3];
        cin >> t[0] >> t[1] >> t[2];
        sort(t, t + 3);
        for(auto b : {make_pair(t[0], t[1]), make_pair(t[1], t[2]), make_pair(t[0], t[2])}){
            if(bok.count(b)){ // wspolna przekatna, wiec trojkaty sasiaduja
                g[i].pb(bok[b]);
                g[bok[b]].pb(i);
            }
            bok[b] = i;
        }
    }
    int wyn = 0;
    for(int v = 0; v < n - 2; v++){
        int ile = 1;
        for(int u : g[v]) ile += glab(u, v);
        wyn = max(wyn, ile);
    }
    cout << wyn << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
