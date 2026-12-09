// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Wynik meczu (mec) - XVI OIJ, II etap (zadanie próbne)

    Obserwacje:
    1. Każda litera notatek to jeden gol, więc wynik to liczba liter A i liczba liter B.
    2. Uwaga na format: między liczbami a dwukropkiem jest po jednej spacji, czyli
       wypisujemy a << " : " << b.
    Złożoność: O(długość napisu).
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
    int algogrod = 0, bajtocja = 0;
    for(char c : s){
        if(c == 'A') algogrod++;
        else bajtocja++;
    }
    cout << algogrod << " : " << bajtocja << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
