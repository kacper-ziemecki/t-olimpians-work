// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Prestiżowe zawody (pre) - XVII OIJ, I etap (zadanie otwarte)

    Obserwacje:
    1. Kolejność liter w pudełku nie ma znaczenia - liczy się tylko, ile jest każdej litery.
    2. Napis da się ułożyć <=> każdej litery mamy co najmniej tyle, ile razy występuje ona w napisie:
       OIJ: O, I, J po 1;  EJOI: E, J, O, I po 1;  IOI: I co najmniej 2 i O co najmniej 1.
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

int ile[26]; // ile[c] = liczba liter 'A' + c w pudełku

bool mozna(const string &napis){ // obs. 2
    int potrzeba[26] = {};
    for(char c : napis) potrzeba[c - 'A']++;
    for(int c = 0; c < 26; c++) if(potrzeba[c] > ile[c]) return false;
    return true;
}

void solve(){
    string s;
    cin >> s;
    for(char c : s) if(c >= 'A' && c <= 'Z') ile[c - 'A']++;
    for(string napis : {"OIJ", "EJOI", "IOI"}) cout << (mozna(napis) ? 'T' : 'N');
    cout << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
