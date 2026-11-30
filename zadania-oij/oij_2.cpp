// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    OIJ (oij) - XV OIJ, I etap

    Obserwacje:
    1. Fragment jest dobry, gdy zawiera podciąg "oij". Nadmiarowe litery (przed pierwszym
       fragmentem lub za ostatnim) można zawsze dokleić do sąsiedniego fragmentu.
    2. Zachłannie: idziemy od lewej i szukamy kolejno liter o, i, j. Gdy znajdziemy j,
       zamykamy fragment (jak najwcześniej) i zaczynamy szukać od nowa.
       Wcześniejsze zamknięcie fragmentu nigdy nie szkodzi, bo zostawia dłuższą resztę napisu.
    3. Jeśli nie zamknęliśmy żadnego fragmentu, odpowiedzią jest NIE.
    Złożoność: O(|S|).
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
    const string w = "oij";
    int k = 0, ile = 0; // k - ile liter "oij" już dopasowaliśmy w bieżącym fragmencie
    for(char c : s){
        if(c == w[k]) k++;
        if(k == 3){ ile++; k = 0; } // zamykamy fragment
    }
    if(ile == 0) cout << "NIE" << endl;
    else cout << ile << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
