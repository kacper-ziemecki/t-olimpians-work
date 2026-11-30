// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Zadanie: Zepsuta klawiatura (zkl) - XX OIJ, zawody I stopnia

    Obserwacje:
    1. Litera 'd' nigdy nie trafia do tekstu, więc tekst to podciąg liter S różnych od 'd'
       - wystarczy dla każdej pozycji wiedzieć, czy na końcu jest usunięta.
    2. 'd' usuwa OSTATNIE wystąpienie NAJWIĘKSZEJ litery w tekście. Dla każdej litery trzymamy
       stos pozycji jej wystąpień (jeszcze nieusuniętych) - ostatnie wystąpienie to wierzch stosu.
    3. Przy 'd' idziemy od 'z' w dół do pierwszego niepustego stosu i zdejmujemy z niego wierzch
       (oznaczamy tę pozycję jako usuniętą). Wszystkie stosy puste -> nic się nie dzieje.
    4. Na koniec wypisujemy nieusunięte litery (różne od 'd') w kolejności wpisania.

    Złożoność: O(26 * |S|) czasu, O(|S|) pamięci.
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
    int n = s.size();

    vector<vector<int>> st(26);      // st[c] - pozycje nieusuniętych wystąpień litery c
    vector<bool> removed(n, false);  // removed[i] - czy znak z pozycji i został skasowany

    for(int i = 0; i < n; i++){
        int c = s[i] - 'a';
        if(s[i] != 'd'){
            st[c].pb(i);             // zwykła litera - dopisujemy do tekstu
            continue;
        }
        // leksykograficzny backspace: największa litera, jej ostatnie wystąpienie
        for(int l = 25; l >= 0; l--){
            if(!st[l].empty()){
                removed[st[l].back()] = true;
                st[l].pop_back();
                break;
            }
        }
    }

    // wypisujemy to, co zostało w tekście
    string res;
    for(int i = 0; i < n; i++)
        if(s[i] != 'd' && !removed[i]) res += s[i];
    cout << res << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
