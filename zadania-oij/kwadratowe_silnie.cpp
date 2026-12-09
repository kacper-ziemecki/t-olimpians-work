// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Kwadratowe silnie (kwadratowe) - IX OIG, zawody drużynowe, etap III

    Obserwacje:
    1. Sumy dla n = 1..4: 1, 3, 9, 33 - kwadratami są tylko 1 i 9.
    2. Dla k >= 5 liczba k! kończy się zerem, więc dla n >= 4 suma kończy się cyfrą 3 (jak 33),
       a żaden kwadrat nie kończy się na 3.
    3. Odpowiedź TAK tylko dla n = 1 i n = 3. Wejście ma postać "n!".
    Złożoność: O(1).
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
    int n = stoi(s.substr(0, s.find('!')));
    cout << (n == 1 || n == 3 ? "TAK" : "NIE") << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
