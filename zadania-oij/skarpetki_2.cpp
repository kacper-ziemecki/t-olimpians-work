// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Skarpetki (ska) - XVII OIJ, II etap (zadanie próbne)

    Obserwacje:
    1. Pary białe i pary czarne kompletujemy niezależnie, więc wystarczy policzyć skarpetki
       każdego koloru.
    2. Z k skarpetek jednego koloru powstaje k / 2 par (dzielenie całkowite, nieparzysta
       skarpetka zostaje bez pary).
    3. Wynik = (liczba B) / 2 + (liczba C) / 2.
    Złożoność: O(długość ciągu).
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
    string s;
    cin >> s;
    int biale = 0, czarne = 0;
    for(char c : s){
        if(c == 'B') biale++;
        else czarne++;
    }
    cout << biale / 2 + czarne / 2 << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
