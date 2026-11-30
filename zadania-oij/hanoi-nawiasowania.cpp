// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Hanoi-nawiasowania (han) - XVII OIJ, III etap

    Obserwacje:
    1. Krążki z pręta 1 schodzą w kolejności s[0], s[1], ... Pręt 3 czytany z góry na dół ma być
       poprawnym nawiasowaniem, czyli czytany od dołu (w kolejności kładzenia) musi mieć w każdym
       prefiksie co najmniej tyle ')' co '(' i na końcu po równo. Gdy liczby '(' i ')' są różne - NIE.
    2. Strategia: ')' zawsze kładziemy od razu na pręt 3 (1 3). '(' kładziemy od razu, jeśli na
       pręcie 3 jest nadwyżka ')' (b > 0); w przeciwnym razie odkładamy ją na pręt 2 (1 2).
       Na koniec przenosimy wszystkie odłożone '(' z pręta 2 na pręt 3 (2 3) - nadwyżka ')' wynosi
       wtedy dokładnie tyle, ile ich jest. Koszt: N + d, gdzie d = liczba odłożonych '('
       = max po prefiksach s z (liczba '(' - liczba ')').
    3. Mniej się nie da: każdy krążek rusza się >= 1 raz, a krążek ruszany dokładnie raz idzie
       prosto 1 -> 3 i już tam zostaje (w kolejności s). Dla prefiksu s z nadwyżką d nawiasów '('
       spód pręta 3 (do ostatniego "jednoruchowego" krążka z prefiksu) składa się z krążków tego
       prefiksu i musi mieć nadwyżkę ')', więc co najmniej d krążków prefiksu rusza się >= 2 razy.
    Złożoność: O(N).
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
    int otw = count(s.begin(), s.end(), '(');
    if(2 * otw != n){ // obs. 1
        cout << "NIE" << endl;
        return;
    }

    string ruchy;
    int ile = 0, b = 0, odlozone = 0; // b = nadwyżka ')' nad '(' na pręcie 3
    for(char c : s){                  // obs. 2
        if(c == ')'){ ruchy += "1 3\n"; b++; }
        else if(b > 0){ ruchy += "1 3\n"; b--; }
        else{ ruchy += "1 2\n"; odlozone++; }
        ile++;
    }
    for(int i = 0; i < odlozone; i++){
        ruchy += "2 3\n";
        ile++;
    }
    cout << ile << endl << ruchy;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
