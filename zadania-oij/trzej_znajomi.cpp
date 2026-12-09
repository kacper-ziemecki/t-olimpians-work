// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Trzej znajomi (abc) - XIII OIG, zawody indywidualne, etap II

    Obserwacje:
    1. Wrzucamy wszystkie 3n par (wartość, pozycja) do jednej tablicy i sortujemy po wartości.
    2. Ciąg d o min >= L i max <= R istnieje wtedy i tylko wtedy, gdy przedział wartości [L, R]
       zawiera choć jedną opcję z każdej pozycji.
    3. Gąsienica (dwa wskaźniki) po posortowanej tablicy: dla każdego prawego końca przesuwamy
       lewy, dopóki okno nadal pokrywa wszystkie n pozycji; minimalizujemy R - L.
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

void solve(){
    int n;
    cin >> n;
    vector<pair<int,int>> v; // (wartość, pozycja)
    for(int k = 0; k < 3; k++)
        for(int i = 0; i < n; i++){
            int x;
            cin >> x;
            v.pb({x, i});
        }
    sort(v.begin(), v.end());
    vector<int> cnt(n, 0);
    int pokryte = 0, wynik = INT_MAX;
    for(int l = 0, r = 0; r < (int)v.size(); r++){
        if(cnt[v[r].second]++ == 0) pokryte++;
        // zwężamy okno z lewej, dopóki pokrywa wszystkie pozycje
        while(pokryte == n){
            wynik = min(wynik, v[r].first - v[l].first);
            if(--cnt[v[l].second] == 0) pokryte--;
            l++;
        }
    }
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
