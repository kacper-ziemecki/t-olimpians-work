// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Płyta CD (plyta) - VIII OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Zamieniamy każdy czas M:SS na sekundy i sumujemy.
    2. Wynik wypisujemy jako MM:SS z zerami wiodącymi (minuty < 80).
    Złożoność: O(n).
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
    int sek = 0;
    for(int i = 0; i < n; i++){
        int m, s;
        char dwukropek;
        cin >> m >> dwukropek >> s;
        sek += 60 * m + s;
    }
    cout << setw(2) << setfill('0') << sek / 60 << ':' << setw(2) << setfill('0') << sek % 60 << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
