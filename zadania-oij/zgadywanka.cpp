// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Zgadywanka (zgadywanka) - IX OIG, zawody drużynowe, etap II

    Obserwacje:
    1. Wynik to [3 (250 + T)]^2 = 9 (250 + T)^2, czyli liczba podzielna przez 9.
    2. Liczba jest podzielna przez 9 <=> suma jej cyfr jest podzielna przez 9. Brakująca cyfra
       C z [1, 9] jest więc jednoznacznie wyznaczona: C = 9 - (suma znanych cyfr mod 9)
       (gdy reszta to 0, C = 9). Samo T nie jest potrzebne.
    Złożoność: O(|W|).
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
    string W, T;
    cin >> W >> T;
    int suma = 0;
    for(char c : W) if(c != '?') suma += c - '0';
    cout << 9 - suma % 9 << endl; // uzupełnienie do wielokrotności 9
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
