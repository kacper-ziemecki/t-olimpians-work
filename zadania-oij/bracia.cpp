// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Bracia (bra) - V OIG, etap III

    Obserwacje:
    1. Rodzeństwo c zajmuje przedział [pierwszy_c, ostatni_c]. Może zostać tylko wtedy, gdy
       wszyscy chłopcy z innych rodzin stojący w tym przedziale odejdą - a z nimi całe
       ich rodzeństwa.
    2. Dwa rodzeństwa mogą zostać jednocześnie wtedy i tylko wtedy, gdy ich przedziały są
       rozłączne (gdy się przecinają, początek jednego leży w przedziale drugiego).
    3. Szukamy więc największej liczby parami rozłącznych przedziałów - klasyczny zachłanny
       wybór po najwcześniejszym końcu. Przeglądamy pozycje od lewej: na końcu przedziału
       bierzemy go, jeśli zaczyna się za końcem ostatnio wybranego.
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
    vector<int> l(n + 1);
    const int M = 1000001;
    vector<int> pierwszy(M, 0), ostatni(M, 0);
    for(int i = 1; i <= n; i++){
        cin >> l[i];
        if(!pierwszy[l[i]]) pierwszy[l[i]] = i;
        ostatni[l[i]] = i;
    }
    int wynik = 0, koniec = 0; // koniec ostatnio wybranego przedziału
    for(int p = 1; p <= n; p++){
        int c = l[p];
        if(ostatni[c] == p && pierwszy[c] > koniec){ wynik++; koniec = p; }
    }
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
